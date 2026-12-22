package expo.modules.wakealarm

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WakeAlarmModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("WakeAlarm")

    // list: JSON text [{at, title, body}]
    Function("setAlarms") { list: String -> Alarms.save(context, list) }
    Function("test") { seconds: Int -> Alarms.set(context, Alarms.TEST, System.currentTimeMillis() + seconds * 1000L, "Test alarm", "It works. Tap Stop.") }
    Function("stop") { Alarms.stop(context) }
    Function("later") { Alarms.later(context) }
    Function("ringing") { Alarms.ringing(context) }
    Function("status") {
      val power = context.getSystemService(Context.POWER_SERVICE) as PowerManager
      mapOf("allowed" to Alarms.allowed(context), "exact" to Alarms.exact(context), "battery" to power.isIgnoringBatteryOptimizations(context.packageName))
    }
    Function("openSettings") { kind: String ->
      val app = Uri.parse("package:" + context.packageName)
      val intent = when {
        kind == "notifications" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O -> Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
        kind == "exact" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, app)
        else -> Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, app)
      }
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
  }
}
