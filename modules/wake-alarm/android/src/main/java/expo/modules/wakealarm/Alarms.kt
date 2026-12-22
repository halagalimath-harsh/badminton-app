package expo.modules.wakealarm

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject

/** Alarms are kept on the phone, set with the system alarm clock, and ring until someone stops them. */
internal object Alarms {
  private const val CHANNEL = "badminton-alarm"
  private const val NOTE = 7001
  private const val FIRST = 7100
  private const val MAX = 30
  const val TEST = 7199
  const val SNOOZE = 7198
  const val FIRE = "expo.modules.wakealarm.FIRE"
  const val STOP = "expo.modules.wakealarm.STOP"
  const val LATER = "expo.modules.wakealarm.LATER"

  private fun prefs(c: Context) = c.getSharedPreferences("wake_alarm", Context.MODE_PRIVATE)
  private fun manager(c: Context) = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
  private fun notes(c: Context) = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
  private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

  private fun send(c: Context, code: Int, action: String, title: String = "", body: String = ""): PendingIntent =
    PendingIntent.getBroadcast(c, code, Intent(c, AlarmReceiver::class.java).setAction(action).putExtra("title", title).putExtra("body", body), FLAGS)

  private fun openApp(c: Context): PendingIntent? =
    c.packageManager.getLaunchIntentForPackage(c.packageName)?.let {
      PendingIntent.getActivity(c, 7000, it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP), FLAGS)
    }

  fun save(c: Context, list: String) {
    prefs(c).edit().putString("list", list).apply()
    arm(c)
  }

  /** Clears the old alarms and sets every saved one that is still to come. */
  fun arm(c: Context) {
    for (i in 0 until MAX) manager(c).cancel(send(c, FIRST + i, FIRE))
    val list = try { JSONArray(prefs(c).getString("list", "[]")) } catch (e: Exception) { JSONArray() }
    var n = 0
    for (i in 0 until list.length()) {
      val a: JSONObject = list.getJSONObject(i)
      if (n < MAX && a.getLong("at") > System.currentTimeMillis()) set(c, FIRST + n++, a.getLong("at"), a.optString("title"), a.optString("body"))
    }
  }

  fun set(c: Context, code: Int, at: Long, title: String, body: String) {
    val fire = send(c, code, FIRE, title, body)
    try {
      manager(c).setAlarmClock(AlarmManager.AlarmClockInfo(at, openApp(c)), fire)
    } catch (e: SecurityException) {
      manager(c).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, fire)
    }
  }

  fun exact(c: Context) = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || manager(c).canScheduleExactAlarms()

  fun allowed(c: Context): Boolean {
    if (!notes(c).areNotificationsEnabled()) return false
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return true
    channel(c)
    return notes(c).getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE
  }

  private fun sound(c: Context): Uri = Uri.parse("android.resource://" + c.packageName + "/" + R.raw.wake_alarm)

  private fun channel(c: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val ch = NotificationChannel(CHANNEL, "Wake-up alarm", NotificationManager.IMPORTANCE_HIGH)
    ch.setSound(sound(c), AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
    ch.enableVibration(true)
    ch.vibrationPattern = longArrayOf(0, 700, 500, 700, 500)
    ch.lockscreenVisibility = Notification.VISIBILITY_PUBLIC
    notes(c).createNotificationChannel(ch)
  }

  @Suppress("DEPRECATION")
  fun ring(c: Context, title: String, body: String) {
    channel(c)
    val b = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(c, CHANNEL) else
      Notification.Builder(c).setPriority(Notification.PRIORITY_MAX).setVibrate(longArrayOf(0, 700, 500, 700, 500))
        .setSound(sound(c), AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build())
    b.setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle(title).setContentText(body)
      .setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC)
      .setOngoing(true).setAutoCancel(true).setShowWhen(true).setColor(0xFFE8402D.toInt())
      .addAction(Notification.Action.Builder(null, "Stop", send(c, 7002, STOP)).build())
      .addAction(Notification.Action.Builder(null, "5 more minutes", send(c, 7003, LATER, title, body)).build())
    openApp(c)?.let { b.setContentIntent(it).setFullScreenIntent(it, true) }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) b.setTimeoutAfter(10 * 60 * 1000L)
    val n = b.build()
    n.flags = n.flags or Notification.FLAG_INSISTENT // repeat the sound until it is stopped
    notes(c).notify(NOTE, n)
  }

  fun stop(c: Context) = notes(c).cancel(NOTE)
}
