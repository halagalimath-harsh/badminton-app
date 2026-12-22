package expo.modules.wakealarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class AlarmReceiver : BroadcastReceiver() {
  override fun onReceive(c: Context, i: Intent) {
    val title = i.getStringExtra("title") ?: "Badminton"
    val body = i.getStringExtra("body") ?: ""
    when (i.action) {
      Alarms.FIRE -> Alarms.ring(c, title, body)
      Alarms.STOP -> Alarms.stop(c)
      Alarms.LATER -> Alarms.later(c)
    }
  }
}

/** Alarms are lost when a phone restarts or the app is updated, so set them again. */
class RestoreReceiver : BroadcastReceiver() {
  override fun onReceive(c: Context, i: Intent) {
    if (i.action in setOf(Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED, Intent.ACTION_TIME_CHANGED, Intent.ACTION_TIMEZONE_CHANGED)) Alarms.arm(c)
  }
}
