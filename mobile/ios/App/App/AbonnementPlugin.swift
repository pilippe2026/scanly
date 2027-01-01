import Capacitor
import StoreKit

/// LibraID V4.97 – l'abonnement de l'App Store (StoreKit 2), appelé par js/181_v497.js.
/// Rend les achats signés par Apple (« jws ») : c'est le serveur de LibraID qui vérifie la signature (vente/apple.mjs).
@objc(AbonnementPlugin)
public class AbonnementPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AbonnementPlugin"
    public let jsName = "Abonnement"
    public let pluginMethods: [CAPPluginMethod] = ["offres", "acheter", "etat", "restaurer", "gerer", "application"].map {
        CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise)
    }
    private static let prefixe = "fr.libraid.app.ia."
    private var suivi: Task<Void, Never>?

    /// Renouvellement, achat accepté par un parent, remboursement : l'App Store prévient ici.
    override public func load() {
        suivi = Task { [weak self] in
            for await resultat in Transaction.updates {
                if case .verified(let achat) = resultat { await achat.finish() }
                self?.notifyListeners("change", data: [:])
            }
        }
    }

    deinit { suivi?.cancel() }

    @objc func offres(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let produits = try await Product.products(for: ids)
                call.resolve(["offres": produits.map { p in
                    ["id": p.id, "prix": p.displayPrice, "valeur": NSDecimalNumber(decimal: p.price).doubleValue, "devise": p.priceFormatStyle.currencyCode]
                }])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func acheter(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        Task { @MainActor in
            do {
                guard let produit = try await Product.products(for: [id]).first else { return call.reject("Cet abonnement n’est pas disponible dans l’App Store.") }
                switch try await produit.purchase() {
                case .success(let resultat):
                    guard case .verified(let achat) = resultat else { return call.reject("L’App Store n’a pas confirmé cet achat.") }
                    await achat.finish()
                    call.resolve(["etat": "achete", "jws": resultat.jwsRepresentation])
                case .pending: call.resolve(["etat": "attente"])
                case .userCancelled: call.resolve(["etat": "annule"])
                @unknown default: call.resolve(["etat": "attente"])
                }
            } catch StoreKitError.userCancelled { call.resolve(["etat": "annule"]) } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func etat(_ call: CAPPluginCall) {
        Task { call.resolve(await Self.enCours()) }
    }

    @objc func restaurer(_ call: CAPPluginCall) {
        Task {
            do { try await AppStore.sync(); call.resolve(await Self.enCours()) }
            catch StoreKitError.userCancelled { call.reject("Annulé") }
            catch { call.reject(error.localizedDescription) }
        }
    }

    /// La page d'Apple pour changer de formule ou arrêter l'abonnement.
    @objc func gerer(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard let scene = self.bridge?.viewController?.view.window?.windowScene else { return call.reject("Écran indisponible") }
            do { try await AppStore.showManageSubscriptions(in: scene); call.resolve() } catch { call.reject(error.localizedDescription) }
        }
    }

    /// Le reçu de l'application : un numéro propre au compte Apple, pour un seul essai gratuit.
    @objc func application(_ call: CAPPluginCall) {
        Task {
            do {
                let recu = try await AppTransaction.shared
                guard case .verified = recu else { return call.reject("L’App Store ne confirme pas cette application.") }
                call.resolve(["jws": recu.jwsRepresentation])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    /// L'abonnement en cours qui finit le plus tard.
    private static func enCours() async -> [String: Any] {
        var dernier: (fin: Date, jws: String)?
        for await resultat in Transaction.currentEntitlements {
            guard case .verified(let achat) = resultat, achat.productID.hasPrefix(prefixe), let fin = achat.expirationDate else { continue }
            if dernier == nil || fin > dernier!.fin { dernier = (fin, resultat.jwsRepresentation) }
        }
        return dernier.map { ["jws": $0.jws] } ?? [:]
    }
}
