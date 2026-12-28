package com.vinodenterprise.manager;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;

/** Shows the shop manager, which is packed inside the app. Only that page can run here; every other link opens in the browser. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", START = "https://" + HOST + "/admin/index.html";
  private static final int PICK = 1;
  private static final Map<String, String> TYPES = Map.of("html", "text/html", "js", "text/javascript", "css", "text/css", "svg", "image/svg+xml", "json", "application/json", "woff2", "font/woff2");
  private WebView web;
  private ValueCallback<Uri[]> picking;

  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false); s.setAllowContentAccess(true);
    web.addJavascriptInterface(new KeyVault(this), "desktop");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); if (!HOST.equals(u.getHost())) return null;
        String path = String.valueOf(u.getPath()).replaceFirst("^/", "");
        try { return new WebResourceResponse(TYPES.getOrDefault(path.substring(path.lastIndexOf('.') + 1), "application/octet-stream"), "utf-8", getAssets().open(path)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Map.of(), new ByteArrayInputStream(new byte[0])); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); if (HOST.equals(u.getHost())) return false;
        if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { Toast.makeText(MainActivity.this, "No browser is installed.", Toast.LENGTH_LONG).show(); }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
        if (picking != null) picking.onReceiveValue(null);
        picking = done;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        try { startActivityForResult(Intent.createChooser(i, "Choose a photo"), PICK); return true; } catch (ActivityNotFoundException e) { picking = null; return false; }
      }
    });
    setContentView(web);
    web.loadUrl(START);
  }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    if (code != PICK || picking == null) return;
    List<Uri> l = new ArrayList<>();
    if (result == RESULT_OK && data != null) {
      ClipData c = data.getClipData();
      if (c != null) for (int i = 0; i < c.getItemCount(); i++) l.add(c.getItemAt(i).getUri()); else if (data.getData() != null) l.add(data.getData());
    }
    picking.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); picking = null;
  }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
