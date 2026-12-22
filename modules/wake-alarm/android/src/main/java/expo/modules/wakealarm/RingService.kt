package expo.modules.wakealarm

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator

/** Plays the alarm in a loop until it is stopped, for ten minutes at most. */
class RingService : Service() {
  private var player: MediaPlayer? = null
  private val end = Handler(Looper.getMainLooper())

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val note = Alarms.note(this, intent?.getStringExtra("title") ?: "Badminton", intent?.getStringExtra("body") ?: "", false)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) startForeground(Alarms.NOTE, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
    else startForeground(Alarms.NOTE, note)
    ringing = true
    play()
    end.removeCallbacksAndMessages(null)
    end.postDelayed({ stopSelf() }, 10 * 60 * 1000L)
    return START_NOT_STICKY
  }

  private fun play() {
    if (player != null) return
    val audio = getSystemService(Context.AUDIO_SERVICE) as AudioManager
    try { // an alarm at volume zero helps nobody
      if (audio.getStreamVolume(AudioManager.STREAM_ALARM) == 0) audio.setStreamVolume(AudioManager.STREAM_ALARM, (audio.getStreamMaxVolume(AudioManager.STREAM_ALARM) + 1) / 2, 0)
    } catch (e: Exception) {}
    try {
      player = MediaPlayer().apply {
        setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
        setWakeMode(this@RingService, PowerManager.PARTIAL_WAKE_LOCK)
        resources.openRawResourceFd(R.raw.wake_alarm).use { setDataSource(it.fileDescriptor, it.startOffset, it.length) }
        isLooping = true
        prepare()
        start()
      }
    } catch (e: Exception) { android.util.Log.e("WakeAlarm", "sound failed", e) }
    val beat = longArrayOf(0, 700, 500, 700, 900)
    @Suppress("DEPRECATION")
    val v = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) v.vibrate(VibrationEffect.createWaveform(beat, 0)) else @Suppress("DEPRECATION") v.vibrate(beat, 0)
    } catch (e: Exception) {}
  }

  override fun onDestroy() {
    ringing = false
    end.removeCallbacksAndMessages(null)
    try { player?.stop() } catch (e: Exception) {}
    player?.release()
    player = null
    @Suppress("DEPRECATION")
    (getSystemService(Context.VIBRATOR_SERVICE) as Vibrator).cancel()
    super.onDestroy()
  }

  companion object {
    @Volatile var ringing = false
  }
}
