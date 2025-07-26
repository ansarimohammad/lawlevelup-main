# LawLevelUp Android WebView Integration Guide

This guide explains how to properly integrate the LawLevelUp website into an Android WebView application to achieve a native app-like experience.

## Basic WebView Setup

In your `MainActivity.java` or relevant Activity, set up the WebView with these optimized settings:

```java
WebView webView = findViewById(R.id.webView);
WebSettings webSettings = webView.getSettings();

// Enable JavaScript
webSettings.setJavaScriptEnabled(true);

// Optimize for app-like experience
webSettings.setDomStorageEnabled(true);
webSettings.setDatabaseEnabled(true);
webSettings.setAppCacheEnabled(true);
webSettings.setCacheMode(WebSettings.LOAD_DEFAULT);
webSettings.setLoadWithOverviewMode(true);
webSettings.setUseWideViewPort(true);

// Disable zoom controls
webSettings.setBuiltInZoomControls(false);
webSettings.setDisplayZoomControls(false);

// Hide scrollbars for more native feel
webView.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);

// Load the website
webView.loadUrl("https://lawlevelup.online");
```

## Step 1: Load the Bridge Script

To enable app-specific features, inject our bridge script after the page loads:

```java
webView.setWebViewClient(new WebViewClient() {
    @Override
    public void onPageFinished(WebView view, String url) {
        super.onPageFinished(view, url);
        
        // Load the bridge script to enable app detection
        webView.loadUrl("javascript:(function() {" +
            "var script = document.createElement('script');" +
            "script.src = '/androidBridge.js';" +
            "document.body.appendChild(script);" +
            "})()");
    }
});
```

## Step 2: Create JavaScript Interface

To enable two-way communication between the Android app and the website:

```java
// Create a JavaScript interface
class WebAppInterface {
    private Context context;
    
    WebAppInterface(Context context) {
        this.context = context;
    }
    
    @JavascriptInterface
    public void bridgeReady() {
        // Called when the JavaScript bridge is ready
        // Now you can call methods on the web app
        Handler handler = new Handler(Looper.getMainLooper());
        handler.post(() -> {
            webView.evaluateJavascript(
                "AndroidBridge.appReady()",
                null
            );
        });
    }
    
    @JavascriptInterface
    public String getUserData() {
        // Return user data as a JSON string
        // This is just an example - implement your own logic
        return "{\"userId\":\"123\",\"name\":\"Example User\"}";
    }
}

// Add the interface to the WebView
webView.addJavascriptInterface(new WebAppInterface(this), "AndroidBridgeInterface");
```

## Step 3: Handle Navigation

Implement custom URL handling to keep users within the app:

```java
webView.setWebViewClient(new WebViewClient() {
    @Override
    public boolean shouldOverrideUrlLoading(WebView view, String url) {
        // Internal URLs should be loaded within the WebView
        if (url.contains("lawlevelup.online")) {
            return false;
        }
        
        // External links should open in the device browser
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        startActivity(intent);
        return true;
    }
});
```

## Step 4: Enable Back Button Navigation

Handle back button presses to navigate within the WebView:

```java
@Override
public boolean onKeyDown(int keyCode, KeyEvent event) {
    if (keyCode == KeyEvent.KEYCODE_BACK && webView.canGoBack()) {
        webView.goBack();
        return true;
    }
    return super.onKeyDown(keyCode, event);
}
```

## Step 5: Add Other Native Features

### Status Bar Styling

For a fully immersive experience, style the status bar:

```java
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
    Window window = getWindow();
    window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
    window.setStatusBarColor(getResources().getColor(R.color.colorPrimary));
    // For light status bar with dark icons (Android 6.0+)
    window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
}
```

### Splash Screen

Add a splash screen to improve perceived loading time:

```xml
<!-- res/values/styles.xml -->
<style name="SplashTheme" parent="Theme.AppCompat.Light.NoActionBar">
    <item name="android:windowBackground">@drawable/splash_background</item>
    <item name="android:statusBarColor">@color/colorPrimary</item>
</style>
```

### Pull-to-Refresh

Implement SwipeRefreshLayout for a native pull-to-refresh experience:

```java
SwipeRefreshLayout swipeRefreshLayout = findViewById(R.id.swipeRefresh);
swipeRefreshLayout.setOnRefreshListener(() -> {
    webView.reload();
});

// In your WebViewClient
@Override
public void onPageFinished(WebView view, String url) {
    super.onPageFinished(view, url);
    swipeRefreshLayout.setRefreshing(false);
}
```

## Testing Your Integration

1. First, test with the production URL: `https://lawlevelup.online`
2. For development testing, use your local environment (e.g., `http://10.0.2.2:3000` for the Android emulator pointing to localhost)

## Troubleshooting

- **White screen issues**: Enable remote debugging with `WebView.setWebContentsDebuggingEnabled(true);`
- **JavaScript errors**: Check the Chrome DevTools console by navigating to `chrome://inspect/#devices` on your desktop
- **Navigation problems**: Verify your `shouldOverrideUrlLoading` implementation
- **Authentication issues**: Ensure cookies are enabled with `webSettings.setDomStorageEnabled(true);`

## Additional Resources

- For deeper integration with native features, consider using [Capacitor](https://capacitorjs.com/) or [React Native WebView](https://github.com/react-native-webview/react-native-webview) for a more comprehensive solution. 