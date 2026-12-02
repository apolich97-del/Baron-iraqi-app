# تطبيق بارون عراقي — نسخة Flutter / Dart

تطبيق أندرويد وآيفون مكتوب بلغة **Dart** وإطار **Flutter** لصالون **بارون عراقي** (تعز — حوض الأشراف، خلف الجامعة الوطنية).

## استخراج ملف APK على جهازك

```bash
cd flutter_app
flutter create . --platforms=android
flutter pub get
flutter build apk --release
```

سيتم إنشاء ملف التثبيت في:
`build/app/outputs/flutter-apk/app-release.apk`
