# Only for builds made for Detox (-DtestBuildType=release; see plugins/with-detox.js).
# Detox's test runner (AndroidJUnitRunner) uses androidx.tracing from the app's classes;
# the app itself doesn't, so R8 would remove it and the instrumentation would crash on start.
-keep class androidx.tracing.** { *; }
