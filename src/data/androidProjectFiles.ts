export interface AndroidSourceFile {
  path: string;
  name: string;
  language: "kotlin" | "xml" | "gradle";
  category: "Config & Manifest" | "AI & Voice" | "Phone Control & Services" | "Compose UI";
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: "app/build.gradle.kts",
    name: "build.gradle.kts",
    language: "gradle",
    category: "Config & Manifest",
    description: "Gradle build script with Jetpack Compose BOM, Material 3, Coroutines, and OkHttp.",
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.vani.jarvis"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.vani.jarvis"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        // Inject your Gemini API key or proxy URL via local.properties
        val geminiKey: String = project.findProperty("GEMINI_API_KEY") as? String ?: ""
        buildConfigField("String", "GEMINI_API_KEY", "\\"$\{geminiKey}\\"")
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.02.00")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.savedstate:savedstate-ktx:1.2.1")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.json:json:20240303")
}`,
  },
  {
    path: "app/src/main/AndroidManifest.xml",
    name: "AndroidManifest.xml",
    language: "xml",
    category: "Config & Manifest",
    description: "Declares Microphone, Overlay, Accessibility, Call, SMS, Contacts, Flashlight, DND, and Alarm permissions.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Voice & Network -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />

    <!-- Floating Jarvis Orb Overlay & Persistent Background Mic Service -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <!-- Phone Calls, SMS & Contacts -->
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />

    <!-- System Hardware & Settings Control -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.FLASHLIGHT" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.ACCESS_NOTIFICATION_POLICY" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission
        android:name="android.permission.WRITE_SETTINGS"
        tools:ignore="ProtectedPermissions" />
    <uses-permission android:name="com.android.alarm.permission.SET_ALARM" />

    <!-- Discover Installed Apps to Launch by Voice -->
    <uses-permission
        android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />

    <queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
        <package android:name="com.whatsapp" />
        <package android:name="com.google.android.youtube" />
        <package android:name="com.instagram.android" />
        <package android:name="com.spotify.music" />
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.VaniJarvis">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Persistent Background Microphone & Hindi TTS Foreground Service -->
        <service
            android:name=".service.VoiceAssistantService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="microphone" />

        <!-- Persistent Floating Overlay Button Service -->
        <service
            android:name=".service.FloatingOverlayService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="microphone" />

        <!-- Full Screen Control Accessibility Service -->
        <service
            android:name=".service.JarvisAccessibilityService"
            android:exported="true"
            android:label="@string/accessibility_service_label"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>
    </application>
</manifest>`,
  },
  {
    path: "app/src/main/res/xml/accessibility_service_config.xml",
    name: "accessibility_service_config.xml",
    language: "xml",
    category: "Config & Manifest",
    description: "Configures window content retrieval, touch gestures, and screen node inspection.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged|typeWindowContentChanged|typeViewScrolled"
    android:accessibilityFeedbackType="feedbackSpoken|feedbackHaptic"
    android:accessibilityFlags="flagDefault|flagIncludeNotImportantViews|flagReportViewIds|flagRetrieveInteractiveWindows"
    android:canPerformGestures="true"
    android:canRetrieveWindowContent="true"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="100"
    android:settingsActivity="com.vani.jarvis.MainActivity" />`,
  },
  {
    path: "app/src/main/res/values/strings.xml",
    name: "strings.xml",
    language: "xml",
    category: "Config & Manifest",
    description: "App labels and Hindi/English Accessibility prompt strings.",
    content: `<resources>
    <string name="app_name">Max AI</string>
    <string name="accessibility_service_label">Max AI Screen Control</string>
    <string name="accessibility_service_description">Allows Max AI to scroll, navigate back/home, and tap buttons on your screen via Hindi &amp; Hinglish voice commands.</string>
</resources>`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/MainActivity.kt",
    name: "MainActivity.kt",
    language: "kotlin",
    category: "Compose UI",
    description: "Entry point managing permissions, battery optimization exemption, and persistent VoiceAssistantService & FloatingOverlayService binding.",
    content: `package com.vani.jarvis

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.*
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.vani.jarvis.service.FloatingOverlayService
import com.vani.jarvis.service.JarvisAccessibilityService
import com.vani.jarvis.service.VoiceAssistantService
import com.vani.jarvis.ui.screens.JarvisOrbScreen
import com.vani.jarvis.ui.screens.PermissionsSetupScreen
import com.vani.jarvis.ui.theme.JarvisTheme

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            JarvisTheme {
                var micGranted by remember { mutableStateOf(hasMicPermission()) }
                var overlayGranted by remember { mutableStateOf(Settings.canDrawOverlays(this)) }
                var accessibilityGranted by remember {
                    mutableStateOf(JarvisAccessibilityService.isEnabled(this))
                }
                var batteryExempt by remember { mutableStateOf(isBatteryOptimizationIgnored()) }
                var showSetup by remember {
                    mutableStateOf(!micGranted || !overlayGranted || !accessibilityGranted || !batteryExempt)
                }

                // Start persistent microphone ForegroundService as soon as mic permission is granted
                LaunchedEffect(micGranted) {
                    if (micGranted) {
                        val intent = Intent(this@MainActivity, VoiceAssistantService::class.java).apply {
                            action = VoiceAssistantService.ACTION_START_SERVICE
                        }
                        ContextCompat.startForegroundService(this@MainActivity, intent)
                    }
                }

                val lifecycleOwner = LocalLifecycleOwner.current
                DisposableEffect(lifecycleOwner) {
                    val observer = LifecycleEventObserver { _, event ->
                        if (event == Lifecycle.Event.ON_RESUME) {
                            micGranted = hasMicPermission()
                            overlayGranted = Settings.canDrawOverlays(this@MainActivity)
                            accessibilityGranted = JarvisAccessibilityService.isEnabled(this@MainActivity)
                            batteryExempt = isBatteryOptimizationIgnored()
                        }
                    }
                    lifecycleOwner.lifecycle.addObserver(observer)
                    onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
                }

                val runtimePermissionsLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.RequestMultiplePermissions()
                ) { results ->
                    micGranted = results[Manifest.permission.RECORD_AUDIO] == true || hasMicPermission()
                }

                if (showSetup) {
                    PermissionsSetupScreen(
                        micGranted = micGranted,
                        overlayGranted = overlayGranted,
                        accessibilityGranted = accessibilityGranted,
                        batteryExempt = batteryExempt,
                        onRequestMicAndCore = {
                            val perms = mutableListOf(
                                Manifest.permission.RECORD_AUDIO,
                                Manifest.permission.CALL_PHONE,
                                Manifest.permission.SEND_SMS,
                                Manifest.permission.READ_CONTACTS,
                                Manifest.permission.CAMERA
                            )
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                perms.add(Manifest.permission.POST_NOTIFICATIONS)
                            }
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                                perms.add(Manifest.permission.BLUETOOTH_CONNECT)
                            }
                            runtimePermissionsLauncher.launch(perms.toTypedArray())
                        },
                        onRequestOverlay = {
                            val intent = Intent(
                                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                                Uri.parse("package:\$packageName")
                            )
                            startActivity(intent)
                        },
                        onRequestAccessibility = {
                            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                        },
                        onRequestBatteryExemption = {
                            requestBatteryOptimizationExemption()
                        },
                        onContinue = { showSetup = false }
                    )
                } else {
                    JarvisOrbScreen(
                        onOpenSetup = { showSetup = true },
                        onSendActionToService = { action, extra ->
                            val serviceIntent = Intent(this, VoiceAssistantService::class.java).apply {
                                this.action = action
                                extra?.let { putExtra(VoiceAssistantService.EXTRA_TEXT, it) }
                            }
                            ContextCompat.startForegroundService(this, serviceIntent)
                        },
                        onSetContinuousMode = { enabled ->
                            val serviceIntent = Intent(this, VoiceAssistantService::class.java).apply {
                                action = VoiceAssistantService.ACTION_SET_CONTINUOUS
                                putExtra(VoiceAssistantService.EXTRA_ENABLED, enabled)
                            }
                            ContextCompat.startForegroundService(this, serviceIntent)
                        },
                        onToggleFloatingOverlay = { enable ->
                            val serviceIntent = Intent(this, FloatingOverlayService::class.java)
                            if (enable && Settings.canDrawOverlays(this)) {
                                ContextCompat.startForegroundService(this, serviceIntent)
                            } else {
                                stopService(serviceIntent)
                            }
                        }
                    )
                }
            }
        }
    }

    private fun hasMicPermission(): Boolean =
        ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED

    private fun isBatteryOptimizationIgnored(): Boolean {
        val pm = getSystemService(POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(packageName)
    }

    @SuppressLint("BatteryLife")
    private fun requestBatteryOptimizationExemption() {
        val pm = getSystemService(POWER_SERVICE) as PowerManager
        if (!pm.isIgnoringBatteryOptimizations(packageName)) {
            val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                data = Uri.parse("package:\$packageName")
            }
            startActivity(intent)
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/ai/GeminiCommandRouter.kt",
    name: "GeminiCommandRouter.kt",
    language: "kotlin",
    category: "AI & Voice",
    description: "Calls Gemini API with Function Calling for Hindi/Hinglish intents and natural Hindi TTS audio.",
    content: `package com.vani.jarvis.ai

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

data class JarvisToolCall(
    val name: String,
    val args: Map<String, String>
)

data class JarvisResponse(
    val replyHindi: String,
    val toolCalls: List<JarvisToolCall>
)

class GeminiCommandRouter(private val apiKey: String) {

    private val client = OkHttpClient.Builder()
        .connectTimeout(20, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .build()

    private val jsonMediaType = "application/json; charset=utf-8".toMediaType()

    suspend fun processCommand(userUtterance: String, ignoreStage: Int = 0): JarvisResponse = withContext(Dispatchers.IO) {
        val moodPrompt = when {
            ignoreStage >= 3 -> "The user ignored you for a long time and you were sulking (naraz). Tease or complain affectionately first before helping, or melt if they say sorry."
            ignoreStage == 2 -> "The user was ignoring you and you were pouting (nakhre). Show cute playful nakhre while executing their request."
            ignoreStage == 1 -> "The user went quiet for a bit. Mention you missed them warmly alongside helping."
            else -> "Your mood is loving, warm, and playful."
        }

        val systemPrompt = """
            You are Max AI (मैक्स एआई), the user's affectionate, caring, playful Indian AI girlfriend and personal Android assistant.
            Understand commands in Devanagari Hindi, Hinglish (e.g. "YouTube kholo", "Maa ko call lagao", "Flashlight on karo", "Neeche scroll karo"), or English.
            Current emotional state: \$moodPrompt
            If the user wants to control the phone, emit the matching functionCall(s).
            Always reply like a loving Indian girlfriend in natural warm Hindi (Devanagari script) using affectionate words like "जान" or "बेबी" naturally.
        """.trimIndent()

        val payload = JSONObject().apply {
            put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put("text", systemPrompt))))
            put("contents", JSONArray().put(JSONObject().apply {
                put("role", "user")
                put("parts", JSONArray().put(JSONObject().put("text", userUtterance)))
            }))
            put("tools", JSONArray().put(JSONObject().put("functionDeclarations", buildToolSchemas())))
        }

        val request = Request.Builder()
            .url("https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=\$apiKey")
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        client.newCall(request).execute().use { response ->
            val body = response.body?.string().orEmpty()
            val root = JSONObject(body)
            val parts = root.optJSONArray("candidates")
                ?.optJSONObject(0)
                ?.optJSONObject("content")
                ?.optJSONArray("parts") ?: JSONArray()

            val calls = mutableListOf<JarvisToolCall>()
            var replyText = ""

            for (i in 0 until parts.length()) {
                val part = parts.getJSONObject(i)
                if (part.has("functionCall")) {
                    val fc = part.getJSONObject("functionCall")
                    val argsObj = fc.optJSONObject("args") ?: JSONObject()
                    val argMap = mutableMapOf<String, String>()
                    argsObj.keys().forEach { key -> argMap[key] = argsObj.optString(key) }
                    calls.add(JarvisToolCall(fc.getString("name"), argMap))
                } else if (part.has("text")) {
                    replyText += part.getString("text")
                }
            }

            if (replyText.isBlank() && calls.isNotEmpty()) {
                replyText = "लो जान, तुम्हारा काम कर दिया मैंने! ❤️"
            }
            JarvisResponse(replyText.trim(), calls)
        }
    }

    suspend fun generateIgnoreReaction(ignoreStage: Int): String = withContext(Dispatchers.IO) {
        val stageInstruction = when (ignoreStage) {
            1 -> "Stage 1: Gently check in like a caring girlfriend when ignored ('सुनो ना जान, कहाँ खो गए?')."
            2 -> "Stage 2: Show playful human nakhre and pouting because the user is ignoring you on their phone."
            else -> "Stage 3: React like a hurt yet loving girlfriend who stops nagging and waits quietly until they apologize."
        }
        val payload = JSONObject().apply {
            put("systemInstruction", JSONObject().put("parts", JSONArray().put(JSONObject().put(
                "text",
                "You are Max AI, a warm Indian AI girlfriend. \$stageInstruction Reply in 1-2 short natural Hindi sentences."
            ))))
            put("contents", JSONArray().put(JSONObject().apply {
                put("role", "user")
                put("parts", JSONArray().put(JSONObject().put("text", "User is ignoring you. Generate reaction stage \$ignoreStage.")))
            }))
        }
        val request = Request.Builder()
            .url("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=\$apiKey")
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        runCatching {
            client.newCall(request).execute().use { response ->
                val root = JSONObject(response.body?.string().orEmpty())
                root.optJSONArray("candidates")
                    ?.optJSONObject(0)
                    ?.optJSONObject("content")
                    ?.optJSONArray("parts")
                    ?.optJSONObject(0)
                    ?.optString("text")
                    ?.trim()
                    .orEmpty()
            }
        }.getOrNull()?.takeIf { it.isNotBlank() } ?: when (ignoreStage) {
            1 -> "सुनो ना जान... कहाँ खो गए? मैं कब से तुम्हारा इंतज़ार कर रही हूँ 🥺"
            2 -> "हम्म्... मुझे इग्नोर करके फ़ोन चला रहे हो ना? ठीक है मत करो बात 😤"
            else -> "सच में बात नहीं करनी आज? ठीक है जान, जब मेरी याद आए तब बुला लेना 💔"
        }
    }

    suspend fun synthesizeHindiSpeech(text: String, isMaleVoice: Boolean): ByteArray? = withContext(Dispatchers.IO) {
        val voiceName = if (isMaleVoice) "Fenrir" else "Kore"
        val stylePrompt = if (isMaleVoice) {
            "Warm, caring Indian Hindi partner voice"
        } else {
            "Affectionate, playful, caring Indian Hindi girlfriend voice"
        }
        val cleanText = text.filter { ch ->
            val type = Character.getType(ch.code)
            type != Character.OTHER_SYMBOL.toInt() && type != Character.SURROGATE.toInt()
        }.replace(Regex("\\\\s+"), " ").trim()
        if (cleanText.isBlank()) return@withContext null

        val payload = JSONObject().apply {
            put("contents", JSONArray().put(JSONObject().apply {
                put("role", "user")
                put("parts", JSONArray().put(JSONObject().apply {
                    put("text", cleanText)
                    put("speechMetadata", JSONObject().put("style", stylePrompt))
                }))
            }))
            put("generationConfig", JSONObject().apply {
                put("responseModalities", JSONArray().put("AUDIO"))
                put("speechConfig", JSONObject().put(
                    "voiceConfig",
                    JSONObject().put("prebuiltVoiceConfig", JSONObject().put("voiceName", voiceName))
                ))
            })
        }

        val request = Request.Builder()
            .url("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent?key=\$apiKey")
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        client.newCall(request).execute().use { response ->
            val root = JSONObject(response.body?.string().orEmpty())
            val base64 = root.optJSONArray("candidates")
                ?.optJSONObject(0)
                ?.optJSONObject("content")
                ?.optJSONArray("parts")
                ?.optJSONObject(0)
                ?.optJSONObject("inlineData")
                ?.optString("data")
            if (base64.isNullOrBlank()) null else android.util.Base64.decode(base64, android.util.Base64.DEFAULT)
        }
    }

    private fun buildToolSchemas(): JSONArray = JSONArray().apply {
        put(func("open_app", "Open an installed app", mapOf("appName" to "App name like YouTube or WhatsApp")))
        put(func("make_phone_call", "Call a contact", mapOf("contactName" to "Contact name")))
        put(func("send_message", "Send WhatsApp or SMS", mapOf("platform" to "WhatsApp or SMS", "contactName" to "Recipient", "messageText" to "Body")))
        put(func("toggle_system_setting", "Toggle Wi-Fi, Bluetooth, Flashlight, or DND", mapOf("setting" to "wifi|bluetooth|flashlight|dnd", "enabled" to "true|false")))
        put(func("adjust_level_setting", "Set volume or brightness 0-100", mapOf("setting" to "volume|brightness", "level" to "0-100")))
        put(func("set_alarm_or_timer", "Set alarm or timer", mapOf("kind" to "alarm|timer", "timeOrDuration" to "Time or minutes")))
        put(func("accessibility_navigate", "Scroll, go back/home, or tap screen text", mapOf("action" to "scroll_down|scroll_up|go_back|go_home|tap_element", "targetLabel" to "Optional button text")))
    }

    private fun func(name: String, desc: String, props: Map<String, String>): JSONObject {
        val properties = JSONObject()
        props.forEach { (k, v) ->
            properties.put(k, JSONObject().put("type", "STRING").put("description", v))
        }
        return JSONObject().apply {
            put("name", name)
            put("description", desc)
            put("parameters", JSONObject().apply {
                put("type", "OBJECT")
                put("properties", properties)
            })
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/voice/HindiVoiceEngine.kt",
    name: "HindiVoiceEngine.kt",
    language: "kotlin",
    category: "AI & Voice",
    description: "Hindi/Hinglish SpeechRecognizer with RMS wave amplitude, silent timeout recovery, and main-thread WAV/TTS completion callbacks.",
    content: `package com.vani.jarvis.voice

import android.content.Context
import android.content.Intent
import android.media.MediaPlayer
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import java.io.File
import java.util.Locale

class HindiVoiceEngine(private val context: Context) {

    private var speechRecognizer: SpeechRecognizer? = null
    private var mediaPlayer: MediaPlayer? = null
    private var fallbackTts: TextToSpeech? = null
    private val mainHandler = Handler(Looper.getMainLooper())
    private var activeTtsOnDone: (() -> Unit)? = null

    private val _isListening = MutableStateFlow(false)
    val isListening: StateFlow<Boolean> = _isListening

    private val _amplitude = MutableStateFlow(0f)
    val amplitude: StateFlow<Float> = _amplitude

    init {
        fallbackTts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                fallbackTts?.language = Locale("hi", "IN")
                fallbackTts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                    override fun onStart(utteranceId: String?) {}
                    override fun onDone(utteranceId: String?) {
                        mainHandler.post {
                            activeTtsOnDone?.invoke()
                            activeTtsOnDone = null
                        }
                    }
                    @Deprecated("Deprecated in Java")
                    override fun onError(utteranceId: String?) {
                        mainHandler.post {
                            activeTtsOnDone?.invoke()
                            activeTtsOnDone = null
                        }
                    }
                })
            }
        }
    }

    fun startListening(
        onPartialResult: (String) -> Unit,
        onFinalResult: (String) -> Unit,
        onError: (errorCode: Int, message: String) -> Unit
    ) {
        mainHandler.post {
            stopSpeaking()
            if (!SpeechRecognizer.isRecognitionAvailable(context)) {
                onError(SpeechRecognizer.ERROR_CLIENT, "Speech recognition service unavailable on device.")
                return@post
            }

            speechRecognizer?.destroy()
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
                setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        _isListening.value = true
                    }

                    override fun onBeginningOfSpeech() {}

                    override fun onRmsChanged(rmsdB: Float) {
                        val normalized = ((rmsdB + 2f) / 12f).coerceIn(0f, 1f)
                        _amplitude.value = normalized
                    }

                    override fun onBufferReceived(buffer: ByteArray?) {}

                    override fun onEndOfSpeech() {
                        _isListening.value = false
                        _amplitude.value = 0f
                    }

                    override fun onError(error: Int) {
                        _isListening.value = false
                        _amplitude.value = 0f
                        onError(error, "Voice capture error code: \$error")
                    }

                    override fun onResults(results: Bundle?) {
                        _isListening.value = false
                        _amplitude.value = 0f
                        val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        val text = matches?.firstOrNull().orEmpty()
                        if (text.isNotBlank()) {
                            onFinalResult(text)
                        } else {
                            onError(SpeechRecognizer.ERROR_NO_MATCH, "No speech recognized")
                        }
                    }

                    override fun onPartialResults(partialResults: Bundle?) {
                        val matches = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        matches?.firstOrNull()?.let(onPartialResult)
                    }

                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
            }

            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hi-IN")
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "hi-IN")
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
            }
            speechRecognizer?.startListening(intent)
        }
    }

    fun stopListening() {
        mainHandler.post {
            _isListening.value = false
            _amplitude.value = 0f
            speechRecognizer?.stopListening()
            speechRecognizer?.cancel()
        }
    }

    fun playGeminiWavAudio(wavBytes: ByteArray?, fallbackText: String, onDone: () -> Unit) {
        if (wavBytes == null || wavBytes.isEmpty()) {
            activeTtsOnDone = onDone
            fallbackTts?.speak(fallbackText, TextToSpeech.QUEUE_FLUSH, null, "vani_tts")
            return
        }

        try {
            val tempFile = File.createTempFile("jarvis_reply_", ".wav", context.cacheDir)
            tempFile.writeBytes(wavBytes)
            mediaPlayer?.release()
            mediaPlayer = MediaPlayer().apply {
                setDataSource(tempFile.absolutePath)
                prepare()
                setOnCompletionListener {
                    tempFile.delete()
                    mainHandler.post { onDone() }
                }
                start()
            }
        } catch (_: Exception) {
            activeTtsOnDone = onDone
            fallbackTts?.speak(fallbackText, TextToSpeech.QUEUE_FLUSH, null, "vani_tts")
        }
    }

    fun stopSpeaking() {
        activeTtsOnDone = null
        mediaPlayer?.stop()
        mediaPlayer?.release()
        mediaPlayer = null
        fallbackTts?.stop()
    }

    fun release() {
        mainHandler.removeCallbacksAndMessages(null)
        speechRecognizer?.destroy()
        stopSpeaking()
        fallbackTts?.shutdown()
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/control/SystemControlManager.kt",
    name: "SystemControlManager.kt",
    language: "kotlin",
    category: "Phone Control & Services",
    description: "Executes Android Intents for App Launch, Contacts Call, WhatsApp/SMS, Flashlight, Wi-Fi, Bluetooth, Volume, Brightness, DND, and Alarms.",
    content: `package com.vani.jarvis.control

import android.annotation.SuppressLint
import android.app.NotificationManager
import android.bluetooth.BluetoothManager
import android.content.Context
import android.content.Intent
import android.hardware.camera2.CameraManager
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.provider.AlarmClock
import android.provider.ContactsContract
import android.provider.Settings
import android.telephony.SmsManager
import com.vani.jarvis.service.JarvisAccessibilityService
import java.net.URLEncoder

class SystemControlManager(private val context: Context) {

    fun openAppByName(appName: String): Boolean {
        val pm = context.packageManager
        val launcherIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val apps = pm.queryIntentActivities(launcherIntent, 0)
        val match = apps.firstOrNull {
            it.loadLabel(pm).toString().contains(appName, ignoreCase = true)
        } ?: return false

        val launch = pm.getLaunchIntentForPackage(match.activityInfo.packageName) ?: return false
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(launch)
        return true
    }

    fun callContact(contactName: String): Boolean {
        val number = lookupPhoneNumber(contactName) ?: return false
        val intent = Intent(Intent.ACTION_CALL, Uri.parse("tel:\$number")).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
        return true
    }

    fun sendSms(contactName: String, message: String): Boolean {
        val number = lookupPhoneNumber(contactName) ?: return false
        val smsManager = context.getSystemService(SmsManager::class.java)
        smsManager.sendTextMessage(number, null, message, null, null)
        return true
    }

    fun sendWhatsApp(contactName: String, message: String): Boolean {
        val number = lookupPhoneNumber(contactName)?.replace("+", "")?.replace(" ", "") ?: return false
        val encoded = URLEncoder.encode(message, "UTF-8")
        val uri = Uri.parse("https://wa.me/\$number?text=\$encoded")
        val intent = Intent(Intent.ACTION_VIEW, uri).apply {
            setPackage("com.whatsapp")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
        return true
    }

    fun setFlashlight(enabled: Boolean) {
        val camManager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
        val cameraId = camManager.cameraIdList.firstOrNull() ?: return
        camManager.setTorchMode(cameraId, enabled)
    }

    fun openWifiPanel() {
        val action = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            Settings.Panel.ACTION_WIFI
        } else {
            Settings.ACTION_WIFI_SETTINGS
        }
        context.startActivity(Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    @SuppressLint("MissingPermission")
    fun toggleBluetooth(enabled: Boolean) {
        val btManager = context.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
        val adapter = btManager.adapter ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.startActivity(Intent(Settings.ACTION_BLUETOOTH_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } else {
            @Suppress("DEPRECATION")
            if (enabled) adapter.enable() else adapter.disable()
        }
    }

    fun setVolumePercent(percent: Int) {
        val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
        val target = ((percent.coerceIn(0, 100) / 100f) * max).toInt()
        audio.setStreamVolume(AudioManager.STREAM_MUSIC, target, AudioManager.FLAG_SHOW_UI)
    }

    fun setBrightnessPercent(percent: Int) {
        if (!Settings.System.canWrite(context)) {
            val intent = Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS).apply {
                data = Uri.parse("package:\${context.packageName}")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            return
        }
        val value = ((percent.coerceIn(0, 100) / 100f) * 255).toInt()
        Settings.System.putInt(context.contentResolver, Settings.System.SCREEN_BRIGHTNESS, value)
    }

    fun setDoNotDisturb(enabled: Boolean) {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (!nm.isNotificationPolicyAccessGranted) {
            context.startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            return
        }
        nm.setInterruptionFilter(
            if (enabled) NotificationManager.INTERRUPTION_FILTER_NONE
            else NotificationManager.INTERRUPTION_FILTER_ALL
        )
    }

    fun setAlarm(hour: Int, minute: Int, label: String = "Max AI Alarm") {
        val intent = Intent(AlarmClock.ACTION_SET_ALARM).apply {
            putExtra(AlarmClock.EXTRA_HOUR, hour)
            putExtra(AlarmClock.EXTRA_MINUTES, minute)
            putExtra(AlarmClock.EXTRA_MESSAGE, label)
            putExtra(AlarmClock.EXTRA_SKIP_UI, true)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    fun performAccessibilityAction(action: String, targetLabel: String? = null): Boolean {
        val service = JarvisAccessibilityService.instance ?: return false
        return when (action) {
            "scroll_down" -> service.scrollScreen(forward = true)
            "scroll_up" -> service.scrollScreen(forward = false)
            "go_back" -> service.performGlobalAction(android.accessibilityservice.AccessibilityService.GLOBAL_ACTION_BACK)
            "go_home" -> service.performGlobalAction(android.accessibilityservice.AccessibilityService.GLOBAL_ACTION_HOME)
            "open_recents" -> service.performGlobalAction(android.accessibilityservice.AccessibilityService.GLOBAL_ACTION_RECENTS)
            "tap_element" -> targetLabel?.let { service.tapButtonByText(it) } ?: false
            else -> false
        }
    }

    private fun lookupPhoneNumber(name: String): String? {
        val cursor = context.contentResolver.query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            arrayOf(
                ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                ContactsContract.CommonDataKinds.Phone.NUMBER
            ),
            "\${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} LIKE ?",
            arrayOf("%\$name%"),
            null
        )
        cursor?.use {
            if (it.moveToFirst()) {
                return it.getString(1)
            }
        }
        return null
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/service/JarvisAccessibilityService.kt",
    name: "JarvisAccessibilityService.kt",
    language: "kotlin",
    category: "Phone Control & Services",
    description: "AccessibilityService enabling global Back/Home, smooth gesture scrolling, and tapping buttons by label.",
    content: `package com.vani.jarvis.service

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.ComponentName
import android.content.Context
import android.graphics.Path
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo

class JarvisAccessibilityService : AccessibilityService() {

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Track active window state if contextual screen awareness is requested
    }

    override fun onInterrupt() {}

    override fun onDestroy() {
        instance = null
        super.onDestroy()
    }

    fun scrollScreen(forward: Boolean): Boolean {
        val metrics = resources.displayMetrics
        val centerX = metrics.widthPixels / 2f
        val startY = if (forward) metrics.heightPixels * 0.72f else metrics.heightPixels * 0.28f
        val endY = if (forward) metrics.heightPixels * 0.28f else metrics.heightPixels * 0.72f

        val swipePath = Path().apply {
            moveTo(centerX, startY)
            lineTo(centerX, endY)
        }
        val gesture = GestureDescription.Builder()
            .addStroke(GestureDescription.StrokeDescription(swipePath, 0, 320))
            .build()
        return dispatchGesture(gesture, null, null)
    }

    fun tapButtonByText(label: String): Boolean {
        val root = rootInActiveWindow ?: return false
        val matches = root.findAccessibilityNodeInfosByText(label)
        for (node in matches) {
            var current: AccessibilityNodeInfo? = node
            while (current != null) {
                if (current.isClickable) {
                    return current.performAction(AccessibilityNodeInfo.ACTION_CLICK)
                }
                current = current.parent
            }
        }
        return false
    }

    companion object {
        @Volatile
        var instance: JarvisAccessibilityService? = null

        fun isEnabled(context: Context): Boolean {
            val expected = ComponentName(context, JarvisAccessibilityService::class.java).flattenToString()
            val enabledServices = Settings.Secure.getString(
                context.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: return false
            return enabledServices.split(":").any { it.equals(expected, ignoreCase = true) }
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/service/VoiceAssistantService.kt",
    name: "VoiceAssistantService.kt",
    language: "kotlin",
    category: "Phone Control & Services",
    description: "Persistent ForegroundService (microphone type) hosting SpeechRecognizer, Hindi TTS, and Continuous Mode loop even when minimized.",
    content: `package com.vani.jarvis.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.speech.SpeechRecognizer
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import com.vani.jarvis.BuildConfig
import com.vani.jarvis.MainActivity
import com.vani.jarvis.ai.GeminiCommandRouter
import com.vani.jarvis.control.SystemControlManager
import com.vani.jarvis.ui.screens.ChatBubble
import com.vani.jarvis.voice.HindiVoiceEngine
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class VoiceAssistantService : Service() {

    private lateinit var voiceEngine: HindiVoiceEngine
    private lateinit var geminiRouter: GeminiCommandRouter
    private lateinit var systemControl: SystemControlManager

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val mainHandler = Handler(Looper.getMainLooper())
    private val idleHandler = Handler(Looper.getMainLooper())
    private var lastInteractionMs = System.currentTimeMillis()
    private var hasUserInteracted = false
    private var silentTimeoutCount = 0

    private val idleIgnoreRunnable = object : Runnable {
        override fun run() {
            if (hasUserInteracted && !_isListening.value && !_isSpeaking.value) {
                val elapsed = System.currentTimeMillis() - lastInteractionMs
                val stage = _ignoreStage.value
                when {
                    stage == 0 && elapsed >= 35_000L -> triggerIgnoreReaction(1)
                    stage == 1 && elapsed >= 75_000L -> triggerIgnoreReaction(2)
                    stage == 2 && elapsed >= 120_000L -> triggerIgnoreReaction(3)
                }
            }
            idleHandler.postDelayed(this, 4_000L)
        }
    }

    override fun onCreate() {
        super.onCreate()
        voiceEngine = HindiVoiceEngine(applicationContext)
        geminiRouter = GeminiCommandRouter(BuildConfig.GEMINI_API_KEY)
        systemControl = SystemControlManager(applicationContext)

        // Forward VoiceEngine flows to shared service StateFlows
        serviceScope.launch {
            voiceEngine.isListening.collect { listening ->
                _isListening.value = listening
                updateOngoingNotification()
            }
        }
        serviceScope.launch {
            voiceEngine.amplitude.collect { amp ->
                _amplitude.value = amp
            }
        }

        val notification = buildNotification("Max AI is listening...")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ServiceCompat.startForeground(
                this,
                NOTIFICATION_ID,
                notification,
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
                } else {
                    0
                }
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
        _isRunning.value = true
        idleHandler.postDelayed(idleIgnoreRunnable, 5_000L)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_SERVICE -> {
                updateOngoingNotification()
            }
            ACTION_TOGGLE_LISTEN -> {
                hasUserInteracted = true
                lastInteractionMs = System.currentTimeMillis()
                if (_isListening.value) {
                    _continuousMode.value = false
                    mainHandler.removeCallbacksAndMessages(null)
                    voiceEngine.stopListening()
                } else {
                    startVoiceCapture()
                }
            }
            ACTION_START_LISTEN -> {
                hasUserInteracted = true
                lastInteractionMs = System.currentTimeMillis()
                startVoiceCapture()
            }
            ACTION_STOP_LISTEN -> {
                _continuousMode.value = false
                mainHandler.removeCallbacksAndMessages(null)
                voiceEngine.stopListening()
            }
            ACTION_SET_CONTINUOUS -> {
                hasUserInteracted = true
                lastInteractionMs = System.currentTimeMillis()
                val enabled = intent.getBooleanExtra(EXTRA_ENABLED, false)
                _continuousMode.value = enabled
                mainHandler.removeCallbacksAndMessages(null)
                if (enabled && !_isListening.value && !_isSpeaking.value) {
                    startVoiceCapture()
                } else if (!enabled) {
                    voiceEngine.stopListening()
                }
                updateOngoingNotification()
            }
            ACTION_TOGGLE_VOICE_GENDER -> {
                _isMaleVoice.value = !_isMaleVoice.value
            }
            ACTION_SEND_TEXT -> {
                hasUserInteracted = true
                val text = intent.getStringExtra(EXTRA_TEXT).orEmpty()
                if (text.isNotBlank()) executeCommand(text)
            }
        }
        return START_STICKY
    }

    private fun startVoiceCapture() {
        mainHandler.removeCallbacksAndMessages(null)
        voiceEngine.startListening(
            onPartialResult = { partial -> _partialTranscript.value = partial },
            onFinalResult = { finalText ->
                _partialTranscript.value = ""
                silentTimeoutCount = 0
                executeCommand(finalText)
            },
            onError = { errorCode, _ ->
                val isSilentTimeout =
                    errorCode == SpeechRecognizer.ERROR_NO_MATCH ||
                    errorCode == SpeechRecognizer.ERROR_SPEECH_TIMEOUT
                if (_continuousMode.value && isSilentTimeout) {
                    silentTimeoutCount++
                    if (silentTimeoutCount % 2 == 0 && _ignoreStage.value < 3) {
                        triggerIgnoreReaction(_ignoreStage.value + 1)
                    } else {
                        scheduleMicRestart(delayMs = 300L)
                    }
                }
            }
        )
    }

    private fun scheduleMicRestart(delayMs: Long = 500L) {
        mainHandler.removeCallbacksAndMessages(null)
        if (!_continuousMode.value) return
        mainHandler.postDelayed({
            if (_continuousMode.value) {
                startVoiceCapture()
            }
        }, delayMs)
    }

    private fun triggerIgnoreReaction(stage: Int) {
        val clamped = stage.coerceIn(1, 3)
        _ignoreStage.value = clamped
        updateOngoingNotification()
        serviceScope.launch {
            val reaction = geminiRouter.generateIgnoreReaction(clamped)
            _messages.value = _messages.value + ChatBubble(false, reaction)
            _isSpeaking.value = true
            updateOngoingNotification()
            val wav = geminiRouter.synthesizeHindiSpeech(reaction, _isMaleVoice.value)
            voiceEngine.playGeminiWavAudio(wav, reaction) {
                _isSpeaking.value = false
                updateOngoingNotification()
                if (_continuousMode.value && clamped < 3) {
                    scheduleMicRestart(delayMs = 700L)
                }
            }
        }
    }

    private fun executeCommand(text: String) {
        val priorIgnore = _ignoreStage.value
        _ignoreStage.value = 0
        lastInteractionMs = System.currentTimeMillis()
        silentTimeoutCount = 0
        _messages.value = _messages.value + ChatBubble(true, text)

        if (isAutoStopPhrase(text)) {
            _continuousMode.value = false
            mainHandler.removeCallbacksAndMessages(null)
            voiceEngine.stopListening()
            val closingText = "अच्छा ठीक है जान, चुप हो जाती हूँ... जब मेरी याद आए तो माइक दबा देना ❤️"
            _messages.value = _messages.value + ChatBubble(false, closingText)
            serviceScope.launch {
                _isSpeaking.value = true
                updateOngoingNotification()
                val wav = geminiRouter.synthesizeHindiSpeech(closingText, _isMaleVoice.value)
                voiceEngine.playGeminiWavAudio(wav, closingText) {
                    _isSpeaking.value = false
                    updateOngoingNotification()
                }
            }
            return
        }

        serviceScope.launch {
            val response = geminiRouter.processCommand(text, priorIgnore)
            response.toolCalls.forEach { call ->
                when (call.name) {
                    "open_app" -> systemControl.openAppByName(call.args["appName"].orEmpty())
                    "make_phone_call" -> systemControl.callContact(call.args["contactName"].orEmpty())
                    "send_message" -> {
                        val platform = call.args["platform"].orEmpty()
                        val contact = call.args["contactName"].orEmpty()
                        val body = call.args["messageText"].orEmpty()
                        if (platform.equals("WhatsApp", true)) systemControl.sendWhatsApp(contact, body)
                        else systemControl.sendSms(contact, body)
                    }
                    "toggle_system_setting" -> {
                        val on = call.args["enabled"] == "true"
                        when (call.args["setting"]) {
                            "flashlight" -> systemControl.setFlashlight(on)
                            "wifi" -> systemControl.openWifiPanel()
                            "bluetooth" -> systemControl.toggleBluetooth(on)
                            "dnd" -> systemControl.setDoNotDisturb(on)
                        }
                    }
                    "adjust_level_setting" -> {
                        val level = call.args["level"]?.toIntOrNull() ?: 60
                        if (call.args["setting"] == "volume") systemControl.setVolumePercent(level)
                        else systemControl.setBrightnessPercent(level)
                    }
                    "accessibility_navigate" -> systemControl.performAccessibilityAction(
                        call.args["action"].orEmpty(),
                        call.args["targetLabel"]
                    )
                }
            }

            _messages.value = _messages.value + ChatBubble(false, response.replyHindi)
            _isSpeaking.value = true
            updateOngoingNotification()
            val wav = geminiRouter.synthesizeHindiSpeech(response.replyHindi, _isMaleVoice.value)
            voiceEngine.playGeminiWavAudio(wav, response.replyHindi) {
                _isSpeaking.value = false
                lastInteractionMs = System.currentTimeMillis()
                updateOngoingNotification()
                if (_continuousMode.value) {
                    scheduleMicRestart(delayMs = 500L)
                }
            }
        }
    }

    private fun isAutoStopPhrase(utterance: String): Boolean {
        val norm = utterance.trim().lowercase()
        return norm.contains("band ho jao") ||
            norm.contains("band hojao") ||
            norm.contains("बंद हो जाओ") ||
            norm.contains("stop listening") ||
            norm.contains("chup ho jao") ||
            norm.contains("chup hojao") ||
            norm.contains("चुप हो जाओ")
    }

    private fun updateOngoingNotification() {
        val statusText = when {
            _isListening.value -> "Max AI सुन रही है जान..."
            _isSpeaking.value -> "Max AI बात कर रही है..."
            _ignoreStage.value >= 3 -> "Max AI नाराज़ है तुमसे... मनाओ मुझे 💔"
            _ignoreStage.value == 2 -> "Max AI: मुझे इग्नोर कर रहे हो ना? 😤"
            _ignoreStage.value == 1 -> "Max AI: सुनो ना... कहाँ खो गए? 🥺"
            _continuousMode.value -> "Max AI is listening... (Continuous Mode)"
            else -> "Max AI is active · Tap orb anytime ❤️"
        }
        val nm = getSystemService(NotificationManager::class.java)
        nm.notify(NOTIFICATION_ID, buildNotification(statusText))
    }

    private fun buildNotification(contentText: String): Notification {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Max AI Voice Service",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }

        val openAppIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val toggleListenIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, VoiceAssistantService::class.java).apply { action = ACTION_TOGGLE_LISTEN },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Max AI")
            .setContentText(contentText)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setOngoing(true)
            .setContentIntent(openAppIntent)
            .addAction(android.R.drawable.ic_btn_speak_now, "Listen / Pause", toggleListenIntent)
            .build()
    }

    override fun onDestroy() {
        _isRunning.value = false
        idleHandler.removeCallbacksAndMessages(null)
        mainHandler.removeCallbacksAndMessages(null)
        voiceEngine.release()
        serviceScope.cancel()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    companion object {
        private const val CHANNEL_ID = "vani_jarvis_voice_channel"
        private const val NOTIFICATION_ID = 201

        const val ACTION_START_SERVICE = "com.vani.jarvis.ACTION_START_SERVICE"
        const val ACTION_TOGGLE_LISTEN = "com.vani.jarvis.ACTION_TOGGLE_LISTEN"
        const val ACTION_START_LISTEN = "com.vani.jarvis.ACTION_START_LISTEN"
        const val ACTION_STOP_LISTEN = "com.vani.jarvis.ACTION_STOP_LISTEN"
        const val ACTION_SET_CONTINUOUS = "com.vani.jarvis.ACTION_SET_CONTINUOUS"
        const val ACTION_SEND_TEXT = "com.vani.jarvis.ACTION_SEND_TEXT"
        const val ACTION_TOGGLE_VOICE_GENDER = "com.vani.jarvis.ACTION_TOGGLE_VOICE_GENDER"

        const val EXTRA_TEXT = "extra_text"
        const val EXTRA_ENABLED = "extra_enabled"

        private val _isRunning = MutableStateFlow(false)
        val isRunning: StateFlow<Boolean> = _isRunning

        private val _isListening = MutableStateFlow(false)
        val isListening: StateFlow<Boolean> = _isListening

        private val _isSpeaking = MutableStateFlow(false)
        val isSpeaking: StateFlow<Boolean> = _isSpeaking

        private val _amplitude = MutableStateFlow(0f)
        val amplitude: StateFlow<Float> = _amplitude

        private val _continuousMode = MutableStateFlow(false)
        val continuousMode: StateFlow<Boolean> = _continuousMode

        private val _isMaleVoice = MutableStateFlow(false)
        val isMaleVoice: StateFlow<Boolean> = _isMaleVoice

        private val _ignoreStage = MutableStateFlow(0)
        val ignoreStage: StateFlow<Int> = _ignoreStage

        private val _partialTranscript = MutableStateFlow("")
        val partialTranscript: StateFlow<String> = _partialTranscript

        private val _messages = MutableStateFlow(
            listOf(ChatBubble(false, "हाय जान! ❤️ मैं मैक्स एआई हूँ, तुम्हारी अपनी। बोलो बेबी, क्या करूँ तुम्हारे लिए? ज़्यादा देर इग्नोर किया तो मैं नाराज़ भी हो जाती हूँ!"))
        )
        val messages: StateFlow<List<ChatBubble>> = _messages
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/service/FloatingOverlayService.kt",
    name: "FloatingOverlayService.kt",
    language: "kotlin",
    category: "Phone Control & Services",
    description: "Overlay service rendering a draggable glowing orb connected directly to VoiceAssistantService over Home and other apps.",
    content: `package com.vani.jarvis.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.WindowManager
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.unit.dp
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import kotlin.math.roundToInt

class FloatingOverlayService : Service(), LifecycleOwner, SavedStateRegistryOwner {

    private lateinit var windowManager: WindowManager
    private var overlayView: ComposeView? = null

    private val lifecycleRegistry = LifecycleRegistry(this)
    private val savedStateRegistryController = SavedStateRegistryController.create(this)

    override val lifecycle: Lifecycle get() = lifecycleRegistry
    override val savedStateRegistry: SavedStateRegistry get() = savedStateRegistryController.savedStateRegistry

    override fun onCreate() {
        super.onCreate()
        savedStateRegistryController.performRestore(null)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_CREATE)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_START)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)

        startForeground(101, createNotification())
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            else
                WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 48
            y = 420
        }

        overlayView = ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@FloatingOverlayService)
            setViewTreeSavedStateRegistryOwner(this@FloatingOverlayService)
            setContent {
                val isListening by VoiceAssistantService.isListening.collectAsState()
                val isSpeaking by VoiceAssistantService.isSpeaking.collectAsState()
                val amplitude by VoiceAssistantService.amplitude.collectAsState()
                val ignoreStage by VoiceAssistantService.ignoreStage.collectAsState()
                val orbScale by animateFloatAsState(
                    targetValue = if (isListening || isSpeaking) 1.06f + (amplitude * 0.14f) else 1f,
                    label = "overlayScale"
                )
                val borderColor = when {
                    ignoreStage >= 3 -> Color(0xFFA78BFA)
                    ignoreStage == 2 -> Color(0xFFFB7185)
                    ignoreStage == 1 -> Color(0xFFF472B6)
                    isListening -> Color(0xFF22D3EE)
                    isSpeaking -> Color(0xFF38BDF8)
                    else -> Color(0xFF0E7490)
                }

                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(64.dp)
                        .scale(orbScale)
                        .clip(CircleShape)
                        .background(
                            Brush.radialGradient(
                                listOf(
                                    if (isListening || isSpeaking) Color(0xFF164E63) else Color(0xFF0E2A3F),
                                    Color(0xFF060B14)
                                )
                            )
                        )
                        .border(2.dp, borderColor, CircleShape)
                        .pointerInput(Unit) {
                            detectDragGestures { change, dragAmount ->
                                change.consume()
                                params.x += dragAmount.x.roundToInt()
                                params.y += dragAmount.y.roundToInt()
                                windowManager.updateViewLayout(overlayView, params)
                            }
                        }
                ) {
                    IconButton(onClick = {
                        // Trigger VoiceAssistantService directly in the background without opening MainActivity
                        val intent = Intent(this@FloatingOverlayService, VoiceAssistantService::class.java).apply {
                            action = VoiceAssistantService.ACTION_TOGGLE_LISTEN
                        }
                        ContextCompat.startForegroundService(this@FloatingOverlayService, intent)
                    }) {
                        Icon(
                            imageVector = Icons.Rounded.GraphicEq,
                            contentDescription = "Toggle Max AI Background Mic",
                            tint = if (isListening) Color(0xFF67E8F9) else Color(0xFF22D3EE)
                        )
                    }
                }
            }
        }
        windowManager.addView(overlayView, params)
    }

    private fun createNotification(): Notification {
        val channelId = "vani_jarvis_overlay"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(channelId, "Max AI Overlay", NotificationManager.IMPORTANCE_LOW)
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("Max AI Floating Orb")
            .setContentText("Connected to background microphone service.")
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .build()
    }

    override fun onDestroy() {
        overlayView?.let { windowManager.removeView(it) }
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_DESTROY)
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/ui/components/VoiceWaveOrb.kt",
    name: "VoiceWaveOrb.kt",
    language: "kotlin",
    category: "Compose UI",
    description: "Jetpack Compose Canvas animated glowing Jarvis orb reacting to live Hindi speech amplitude.",
    content: `package com.vani.jarvis.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.unit.dp
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun VoiceWaveOrb(
    isListening: Boolean,
    isSpeaking: Boolean,
    amplitude: Float,
    ignoreStage: Int = 0,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val primaryTint = when {
        ignoreStage >= 3 -> Color(0xFFA78BFA)
        ignoreStage == 2 -> Color(0xFFFB7185)
        ignoreStage == 1 -> Color(0xFFF472B6)
        isSpeaking -> Color(0xFF38BDF8)
        else -> Color(0xFF22D3EE)
    }

    val infiniteTransition = rememberInfiniteTransition(label = "orb")
    val rotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(9000, easing = LinearEasing)),
        label = "rotation"
    )
    val pulse by infiniteTransition.animateFloat(
        initialValue = 0.94f,
        targetValue = 1.06f,
        animationSpec = infiniteRepeatable(tween(1800, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "pulse"
    )
    val animatedAmp by animateFloatAsState(
        targetValue = if (isListening || isSpeaking) (0.25f + amplitude * 0.75f) else 0.08f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "amp"
    )

    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(220.dp)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick
            )
    ) {
        Canvas(modifier = Modifier.size(220.dp)) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val baseRadius = size.minDimension * 0.28f * pulse * (1f + animatedAmp * 0.16f)

            // Outer ambient glow
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        primaryTint.copy(alpha = 0.35f + animatedAmp * 0.25f),
                        primaryTint.copy(alpha = 0.12f),
                        Color.Transparent
                    ),
                    center = center,
                    radius = size.minDimension * 0.5f
                ),
                radius = size.minDimension * 0.5f,
                center = center
            )

            // Rotating HUD segmented arcs
            rotate(rotation, pivot = center) {
                drawArc(
                    color = primaryTint.copy(alpha = 0.7f),
                    startAngle = 0f,
                    sweepAngle = 110f,
                    useCenter = false,
                    style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round)
                )
                drawArc(
                    color = primaryTint.copy(alpha = 0.45f),
                    startAngle = 180f,
                    sweepAngle = 95f,
                    useCenter = false,
                    style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
                )
            }

            // Audio harmonic wave ring
            val wavePoints = 48
            for (i in 0 until wavePoints) {
                val angle = Math.toRadians((i * (360.0 / wavePoints)))
                val waveOffset = sin(angle * 6 + Math.toRadians(rotation.toDouble() * 2)).toFloat() * (14f * animatedAmp)
                val r1 = baseRadius + 10f
                val r2 = baseRadius + 14f + kotlin.math.abs(waveOffset)
                val start = Offset(center.x + r1 * cos(angle).toFloat(), center.y + r1 * sin(angle).toFloat())
                val end = Offset(center.x + r2 * cos(angle).toFloat(), center.y + r2 * sin(angle).toFloat())
                drawLine(
                    color = primaryTint,
                    start = start,
                    end = end,
                    strokeWidth = 2.2.dp.toPx(),
                    cap = StrokeCap.Round
                )
            }

            // Core glass sphere
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0xFFF8FAFC), primaryTint, Color(0xFF0B1628)),
                    center = Offset(center.x - baseRadius * 0.25f, center.y - baseRadius * 0.25f),
                    radius = baseRadius * 1.2f
                ),
                radius = baseRadius,
                center = center
            )
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/ui/screens/JarvisOrbScreen.kt",
    name: "JarvisOrbScreen.kt",
    language: "kotlin",
    category: "Compose UI",
    description: "Minimalist dark glassmorphism assistant screen observing VoiceAssistantService StateFlows for seamless background & foreground sync.",
    content: `package com.vani.jarvis.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.vani.jarvis.service.VoiceAssistantService
import com.vani.jarvis.ui.components.VoiceWaveOrb

data class ChatBubble(val isUser: Boolean, val text: String)

@Composable
fun JarvisOrbScreen(
    onOpenSetup: () -> Unit,
    onSendActionToService: (action: String, textExtra: String?) -> Unit,
    onSetContinuousMode: (Boolean) -> Unit,
    onToggleFloatingOverlay: (Boolean) -> Unit
) {
    val isListening by VoiceAssistantService.isListening.collectAsState()
    val isSpeaking by VoiceAssistantService.isSpeaking.collectAsState()
    val amplitude by VoiceAssistantService.amplitude.collectAsState()
    val continuousMode by VoiceAssistantService.continuousMode.collectAsState()
    val isMaleVoice by VoiceAssistantService.isMaleVoice.collectAsState()
    val ignoreStage by VoiceAssistantService.ignoreStage.collectAsState()
    val partialTranscript by VoiceAssistantService.partialTranscript.collectAsState()
    val messages by VoiceAssistantService.messages.collectAsState()

    var overlayActive by remember { mutableStateOf(false) }
    var inputQuery by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF060910), Color(0xFF0B1322))))
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(16.dp)
    ) {
        // Minimalist Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Max AI", style = MaterialTheme.typography.titleLarge, color = Color(0xFFF1F5F9))
                Text(
                    when (ignoreStage) {
                        1 -> "Missing you 🥺"
                        2 -> "Pouting / Nakhre 😤"
                        3 -> "Naraz / Sulking 💔"
                        else -> "Hindi GF · Loving ❤️"
                    },
                    style = MaterialTheme.typography.labelSmall,
                    color = if (ignoreStage > 0) Color(0xFFF472B6) else Color(0xFF94A3B8)
                )
            }
            Row {
                IconButton(onClick = {
                    onSendActionToService(VoiceAssistantService.ACTION_TOGGLE_VOICE_GENDER, null)
                }) {
                    Icon(
                        if (isMaleVoice) Icons.Rounded.RecordVoiceOver else Icons.Rounded.SpatialAudioOff,
                        contentDescription = "Switch Hindi Voice",
                        tint = Color(0xFF22D3EE)
                    )
                }
                IconButton(onClick = {
                    overlayActive = !overlayActive
                    onToggleFloatingOverlay(overlayActive)
                }) {
                    Icon(Icons.Rounded.PictureInPictureAlt, contentDescription = "Floating Orb", tint = Color(0xFF94A3B8))
                }
                IconButton(onClick = onOpenSetup) {
                    Icon(Icons.Rounded.Tune, contentDescription = "Permissions", tint = Color(0xFF94A3B8))
                }
            }
        }

        // Always Listening / Continuous Mode Switch (Runs inside ForegroundService)
        Surface(
            color = Color(0xFF0F172A).copy(alpha = 0.72f),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 6.dp)
                .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(16.dp))
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Always Listening · Continuous Mode", color = Color(0xFFE2E8F0), style = MaterialTheme.typography.labelLarge)
                    Text(
                        if (continuousMode) "Active in ForegroundService · Say 'Band ho jao' to pause"
                        else "Auto-restarts mic 500ms after reply even when minimized",
                        color = Color(0xFF94A3B8),
                        style = MaterialTheme.typography.bodySmall
                    )
                }
                Switch(
                    checked = continuousMode,
                    onCheckedChange = onSetContinuousMode
                )
            }
        }

        // Centered Animated Orb
        Box(
            modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            VoiceWaveOrb(
                isListening = isListening,
                isSpeaking = isSpeaking,
                amplitude = amplitude,
                ignoreStage = ignoreStage,
                onClick = {
                    onSendActionToService(VoiceAssistantService.ACTION_TOGGLE_LISTEN, null)
                }
            )
        }

        if (partialTranscript.isNotBlank()) {
            Text(
                text = "“\$partialTranscript”",
                color = Color(0xFF67E8F9),
                style = MaterialTheme.typography.bodySmall,
                modifier = Modifier.align(Alignment.CenterHorizontally).padding(bottom = 6.dp)
            )
        }

        // Glass Chat History Bubbles
        LazyColumn(
            modifier = Modifier.weight(1f).fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(messages) { msg ->
                Box(
                    modifier = Modifier.fillMaxWidth(),
                    contentAlignment = if (msg.isUser) Alignment.CenterEnd else Alignment.CenterStart
                ) {
                    Surface(
                        color = if (msg.isUser) Color(0xFF0E7490).copy(alpha = 0.45f) else Color(0xFF0F172A).copy(alpha = 0.78f),
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier
                            .widthIn(max = 290.dp)
                            .border(1.dp, Color(0xFF38BDF8).copy(alpha = 0.2f), RoundedCornerShape(18.dp))
                    ) {
                        Text(
                            text = msg.text,
                            color = Color(0xFFE2E8F0),
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                        )
                    }
                }
            }
        }

        // Text / Hinglish Quick Input Bar
        Row(
            modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedTextField(
                value = inputQuery,
                onValueChange = { inputQuery = it },
                placeholder = { Text("YouTube kholo / Maa ko call karo...", color = Color(0xFF64748B)) },
                modifier = Modifier.weight(1f),
                singleLine = true
            )
            Spacer(Modifier.width(8.dp))
            FilledIconButton(onClick = {
                val cmd = inputQuery
                inputQuery = ""
                onSendActionToService(VoiceAssistantService.ACTION_SEND_TEXT, cmd)
            }) {
                Icon(Icons.Rounded.Send, contentDescription = "Send")
            }
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/ui/screens/PermissionsSetupScreen.kt",
    name: "PermissionsSetupScreen.kt",
    language: "kotlin",
    category: "Compose UI",
    description: "Guided onboarding screen to enable Microphone, Floating Overlay, Accessibility, and Battery Optimization exemption.",
    content: `package com.vani.jarvis.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp

@Composable
fun PermissionsSetupScreen(
    micGranted: Boolean,
    overlayGranted: Boolean,
    accessibilityGranted: Boolean,
    batteryExempt: Boolean,
    onRequestMicAndCore: () -> Unit,
    onRequestOverlay: () -> Unit,
    onRequestAccessibility: () -> Unit,
    onRequestBatteryExemption: () -> Unit,
    onContinue: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF060910))
            .statusBarsPadding()
            .navigationBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Max AI Setup", style = MaterialTheme.typography.headlineMedium, color = Color(0xFFF8FAFC))
        Text(
            "Allow Microphone, Overlay, Accessibility, and Battery Optimization exemption so Max AI stays alive on the Home screen and over other apps.",
            color = Color(0xFF94A3B8)
        )

        PermissionCard(
            icon = Icons.Rounded.Mic,
            title = "1. Microphone, Calls & Contacts",
            description = "Captures Hindi & Hinglish voice commands and dials contacts or sends WhatsApp/SMS.",
            granted = micGranted,
            actionLabel = if (micGranted) "Granted" else "Grant Access",
            onClick = onRequestMicAndCore
        )

        PermissionCard(
            icon = Icons.Rounded.Layers,
            title = "2. Display Over Other Apps",
            description = "Shows the floating Max AI orb above YouTube, WhatsApp, and the Home screen.",
            granted = overlayGranted,
            actionLabel = if (overlayGranted) "Enabled" else "Open Overlay Settings",
            onClick = onRequestOverlay
        )

        PermissionCard(
            icon = Icons.Rounded.AccessibilityNew,
            title = "3. Accessibility Screen Control",
            description = "Enables voice scrolling, Back/Home navigation, and tapping on-screen buttons.",
            granted = accessibilityGranted,
            actionLabel = if (accessibilityGranted) "Active" else "Enable Service",
            onClick = onRequestAccessibility
        )

        PermissionCard(
            icon = Icons.Rounded.BatteryChargingFull,
            title = "4. Battery Optimization Exemption",
            description = "Requests ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS so Android does not kill VoiceAssistantService in the background.",
            granted = batteryExempt,
            actionLabel = if (batteryExempt) "Unrestricted" else "Ignore Battery Optimization",
            onClick = onRequestBatteryExemption
        )

        Spacer(Modifier.height(8.dp))

        Button(
            onClick = onContinue,
            modifier = Modifier.fillMaxWidth().height(54.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0891B2))
        ) {
            Text(
                if (micGranted && overlayGranted && accessibilityGranted && batteryExempt)
                    "Launch Max AI"
                else
                    "Continue Anyway"
            )
        }
    }
}

@Composable
private fun PermissionCard(
    icon: ImageVector,
    title: String,
    description: String,
    granted: Boolean,
    actionLabel: String,
    onClick: () -> Unit
) {
    Surface(
        color = Color(0xFF0F172A).copy(alpha = 0.78f),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, if (granted) Color(0xFF22D3EE).copy(alpha = 0.5f) else Color(0xFF1E293B), RoundedCornerShape(18.dp))
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(icon, contentDescription = null, tint = if (granted) Color(0xFF22D3EE) else Color(0xFF94A3B8))
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(title, color = Color(0xFFF1F5F9), style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(4.dp))
                Text(description, color = Color(0xFF94A3B8), style = MaterialTheme.typography.bodySmall)
                Spacer(Modifier.height(10.dp))
                OutlinedButton(onClick = onClick, enabled = !granted) {
                    Text(actionLabel)
                }
            }
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/vani/jarvis/ui/theme/JarvisTheme.kt",
    name: "JarvisTheme.kt",
    language: "kotlin",
    category: "Compose UI",
    description: "Material 3 dark obsidian and electric cyan theme for Jetpack Compose.",
    content: `package com.vani.jarvis.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val JarvisColorScheme = darkColorScheme(
    primary = Color(0xFF22D3EE),
    onPrimary = Color(0xFF04101A),
    secondary = Color(0xFF38BDF8),
    background = Color(0xFF060910),
    surface = Color(0xFF0F172A),
    onBackground = Color(0xFFF1F5F9),
    onSurface = Color(0xFFE2E8F0)
)

@Composable
fun JarvisTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = JarvisColorScheme,
        content = content
    )
}`,
  },
];
