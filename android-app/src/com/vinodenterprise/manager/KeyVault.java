package com.vinodenterprise.manager;

import android.content.*;
import android.security.keystore.*;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.security.KeyStore;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;

/** Keeps the shop key encrypted with a key held by the phone's secure storage. */
public class KeyVault {
  private static final String NAME = "shop-key";
  private final SharedPreferences prefs;
  KeyVault(Context c) { prefs = c.getSharedPreferences("vault", Context.MODE_PRIVATE); }

  private SecretKey key() throws Exception {
    KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null);
    SecretKey k = (SecretKey) ks.getKey(NAME, null); if (k != null) return k;
    KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
    g.init(new KeyGenParameterSpec.Builder(NAME, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());
    return g.generateKey();
  }
  @JavascriptInterface public String get() {
    try {
      String iv = prefs.getString("iv", null), data = prefs.getString("data", null); if (iv == null || data == null) return null;
      Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(iv, 0)));
      return new String(c.doFinal(Base64.decode(data, 0)), "UTF-8");
    } catch (Exception e) { clear(); return null; }
  }
  @JavascriptInterface public void set(String text) {
    try {
      Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, key());
      prefs.edit().putString("data", Base64.encodeToString(c.doFinal(text.getBytes("UTF-8")), 0)).putString("iv", Base64.encodeToString(c.getIV(), 0)).commit();
    } catch (Exception e) { clear(); }
  }
  @JavascriptInterface public void clear() { prefs.edit().clear().commit(); }
}
