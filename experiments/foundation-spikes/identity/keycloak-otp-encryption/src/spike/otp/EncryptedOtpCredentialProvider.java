package spike.otp;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.util.function.Supplier;
import org.keycloak.credential.CredentialInput;
import org.keycloak.credential.CredentialModel;
import org.keycloak.credential.OTPCredentialProvider;
import org.keycloak.models.KeycloakSession;
import org.keycloak.models.ModelException;
import org.keycloak.models.RealmModel;
import org.keycloak.models.SubjectCredentialManager;
import org.keycloak.models.UserModel;
import org.keycloak.models.credential.OTPCredentialModel;
import org.keycloak.models.utils.UserModelDelegate;
import org.keycloak.storage.StorageId;

/**
 * Stores TOTP secrets encrypted. The check of a code stays Keycloak's own: it gets an opened copy that exists only in memory.
 * An unreadable secret is an error, not a wrong code, so a wrong key does not lock people out through the brute-force counter.
 */
public class EncryptedOtpCredentialProvider extends OTPCredentialProvider {
    private final OtpKeyring keyring;

    EncryptedOtpCredentialProvider(KeycloakSession session, OtpKeyring keyring) {
        super(session);
        this.keyring = keyring;
    }

    /**
     * Every way in for local users ends here: enrolment in the browser, partial import, realm import. Users of an external user storage
     * are not supported: a realm import writes their credentials without asking any provider (run "verify" after a realm import).
     */
    @Override
    public CredentialModel createCredential(RealmModel realm, UserModel user, OTPCredentialModel model) {
        if (!StorageId.isLocalStorage(user.getId())) throw new ModelException("OTP is not supported for users of an external storage");
        OtpRecord sealed = checked(() -> {
            OtpRecord given = new OtpRecord(model.getSecretData(), model.getCredentialData());
            if (!given.isSealed()) return given.seal(keyring, realm.getId(), user.getId());
            given.open(keyring, realm.getId(), user.getId()); // an exported envelope may return only to the same person
            return given;
        });
        model.setSecretData(sealed.secretData());
        model.setCredentialData(sealed.credentialData());
        return super.createCredential(realm, user, model);
    }

    @Override
    public boolean isValid(RealmModel realm, UserModel user, CredentialInput input) {
        return super.isValid(realm, new UserModelDelegate(user) {
            @Override
            public SubjectCredentialManager credentialManager() {
                return opening(realm, user);
            }
        }, input);
    }

    /** The person's credential manager, except that a single credential is handed out as an opened copy and nothing can be written back. */
    private SubjectCredentialManager opening(RealmModel realm, UserModel user) {
        SubjectCredentialManager real = user.credentialManager();
        return (SubjectCredentialManager) Proxy.newProxyInstance(getClass().getClassLoader(), new Class<?>[] {SubjectCredentialManager.class}, (proxy, method, args) -> {
            if (method.getName().equals("updateStoredCredential") || method.getName().equals("createStoredCredential")) throw new ModelException("An opened OTP secret is never stored");
            Object result;
            try {
                result = method.invoke(real, args);
            } catch (InvocationTargetException e) {
                throw e.getCause();
            }
            if (!method.getName().equals("getStoredCredentialById") || !(result instanceof CredentialModel stored)) return result;
            OtpRecord opened = checked(() -> new OtpRecord(stored.getSecretData(), stored.getCredentialData()).open(keyring, realm.getId(), user.getId()));
            CredentialModel copy = stored.shallowClone(); // the stored object may sit in Keycloak's user cache
            copy.setSecretData(opened.secretData());
            copy.setCredentialData(opened.credentialData());
            return copy;
        });
    }

    private static OtpRecord checked(Supplier<OtpRecord> work) {
        try {
            return work.get();
        } catch (IllegalStateException e) {
            throw new ModelException(e.getMessage());
        }
    }
}
