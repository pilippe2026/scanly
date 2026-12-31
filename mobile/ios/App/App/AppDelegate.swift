import UIKit
import Capacitor

class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-essai") { PhotosEssai.lancer() }
        #endif
        return true
    }

    func application(
        _ application: UIApplication,
        configurationForConnecting connectingSceneSession: UISceneSession,
        options: UIScene.ConnectionOptions
    ) -> UISceneConfiguration {
        let configuration = UISceneConfiguration(name: nil, sessionRole: connectingSceneSession.role)
        configuration.delegateClass = SceneDelegate.self
        return configuration
    }

    func application(
        _ application: UIApplication,
        supportedInterfaceOrientationsFor window: UIWindow?
    ) -> UIInterfaceOrientationMask {
        ApplicationDelegateProxy.shared.application(application, supportedInterfaceOrientationsFor: window)
    }
}

#if DEBUG
/// Essai automatique (mobile/essai) : à chaque Documents/etape-N.json, photographie l'écran dans Documents/photo-N.jpg.
/// Absent de l'application publiée (compilé seulement en mode Debug).
enum PhotosEssai {
    private static var suivante = 1

    static func lancer() {
        Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { _ in
            let dossier = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            guard FileManager.default.fileExists(atPath: dossier.appendingPathComponent("etape-\(suivante).json").path),
                  let fenetre = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).flatMap({ $0.windows }).first
            else { return }
            let image = UIGraphicsImageRenderer(bounds: fenetre.bounds).image { _ in
                fenetre.drawHierarchy(in: fenetre.bounds, afterScreenUpdates: true)
            }
            try? image.jpegData(compressionQuality: 0.85)?.write(to: dossier.appendingPathComponent("photo-\(suivante).jpg"), options: .atomic)
            suivante += 1
        }
    }
}
#endif
