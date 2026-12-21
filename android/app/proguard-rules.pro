# Capacitor / WebView bridge
-keep class com.getcapacitor.** { *; }
-keep class org.apache.cordova.** { *; }
-dontwarn com.getcapacitor.**
-dontwarn org.apache.cordova.**

# App native entry + background poll service
-keep class com.tabloyar.app.** { *; }

# Keep line numbers for crash logs (optional)
-keepattributes SourceFile,LineNumberTable
