package com.callowitch.noktanokta;

import android.app.KeyguardManager;
import android.content.Context;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricManager.Authenticators;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Kilit")
public class KilitPlugin extends Plugin {

    @PluginMethod
    public void durum(PluginCall call) {
        KeyguardManager km = (KeyguardManager) getContext().getSystemService(Context.KEYGUARD_SERVICE);
        JSObject r = new JSObject();
        r.put("bio", BiometricManager.from(getContext()).canAuthenticate(Authenticators.BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS);
        r.put("device", km != null && km.isDeviceSecure());
        call.resolve(r);
    }

    @PluginMethod
    public void dogrula(final PluginCall call) {
        final boolean device = Boolean.TRUE.equals(call.getBoolean("device", false));
        getActivity().runOnUiThread(() -> {
            try {
                BiometricPrompt prompt = new BiometricPrompt(
                    getActivity(),
                    ContextCompat.getMainExecutor(getContext()),
                    new BiometricPrompt.AuthenticationCallback() {
                        @Override
                        public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                            bitir(call, true);
                        }

                        @Override
                        public void onAuthenticationError(int code, @NonNull CharSequence msg) {
                            bitir(call, false);
                        }
                    }
                );
                BiometricPrompt.PromptInfo.Builder b = new BiometricPrompt.PromptInfo.Builder()
                    .setTitle(call.getString("title", "Nokta Nokta"))
                    .setSubtitle(call.getString("sub", ""))
                    .setConfirmationRequired(false);
                if (device) {
                    b.setAllowedAuthenticators(Authenticators.BIOMETRIC_WEAK | Authenticators.DEVICE_CREDENTIAL);
                } else {
                    b.setAllowedAuthenticators(Authenticators.BIOMETRIC_WEAK).setNegativeButtonText("Şifreyle gir");
                }
                prompt.authenticate(b.build());
            } catch (Exception e) {
                bitir(call, false);
            }
        });
    }

    private void bitir(PluginCall call, boolean ok) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }

    /* Son uygulamalar ekranında defterin içeriği görünmesin (Android 13 ve üstü) */
    @PluginMethod
    public void gizle(PluginCall call) {
        final boolean hide = Boolean.TRUE.equals(call.getBoolean("hide", false));
        getActivity().runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= 33) getActivity().setRecentsScreenshotEnabled(!hide);
            call.resolve();
        });
    }
}
