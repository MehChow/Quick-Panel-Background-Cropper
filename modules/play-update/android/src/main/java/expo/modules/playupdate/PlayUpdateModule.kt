package expo.modules.playupdate

import android.app.Activity
import android.util.Log
import com.google.android.play.core.appupdate.AppUpdateManager
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PlayUpdateModule : Module() {
  private fun debug(message: String) { Log.i("QPBCUpdateDebug", "[DEBUG-a4f2] $message") }
  private var manager: AppUpdateManager? = null
  private var flowPromise: Promise? = null
  private val requestCode = 17451
  private val listener = InstallStateUpdatedListener { state ->
    debug("event status=${state.installStatus()} bytes=${state.bytesDownloaded()}/${state.totalBytesToDownload()} error=${state.installErrorCode()}")
    sendEvent("onUpdateState", mapOf(
      "status" to state.installStatus(),
      "bytesDownloaded" to state.bytesDownloaded().toDouble(),
      "totalBytes" to state.totalBytesToDownload().toDouble()
    ))
  }

  override fun definition() = ModuleDefinition {
    Name("PlayUpdate")
    Events("onUpdateState")

    OnCreate {
      debug("module create context=${appContext.reactContext != null}")
      appContext.reactContext?.let {
        manager = AppUpdateManagerFactory.create(it)
        manager?.registerListener(listener)
      }
    }
    OnDestroy {
      debug("module destroy")
      manager?.unregisterListener(listener)
      flowPromise?.resolve("failed")
      flowPromise = null
    }
    OnActivityResult { _, result ->
      if (result.requestCode == requestCode) {
        debug("activity result=${result.resultCode} pending=${flowPromise != null}")
        flowPromise?.resolve(if (result.resultCode == Activity.RESULT_OK) "accepted" else if (result.resultCode == Activity.RESULT_CANCELED) "declined" else "failed")
        flowPromise = null
      }
    }
    AsyncFunction("check") { promise: Promise ->
      val updateManager = manager
      if (updateManager == null) {
        debug("check manager unavailable")
        promise.resolve(null)
      } else {
        updateManager.appUpdateInfo.addOnSuccessListener { info ->
          debug("check availability=${info.updateAvailability()} status=${info.installStatus()} version=${info.availableVersionCode()} allowed=${info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)} bytes=${info.bytesDownloaded()}/${info.totalBytesToDownload()}")
          promise.resolve(mapOf(
            "available" to (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE && info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)),
            "versionCode" to info.availableVersionCode(),
            "status" to info.installStatus()
          ))
        }.addOnFailureListener { debug("check failed type=${it.javaClass.simpleName}"); promise.resolve(null) }
      }
    }
    AsyncFunction("start") { promise: Promise ->
      val updateManager = manager
      val activity = appContext.currentActivity
      if (updateManager == null || activity == null || flowPromise != null) {
        debug("start unavailable manager=${updateManager != null} activity=${activity != null} pending=${flowPromise != null}")
        promise.resolve("failed")
      } else {
        updateManager.appUpdateInfo.addOnSuccessListener { info ->
          debug("start availability=${info.updateAvailability()} status=${info.installStatus()} version=${info.availableVersionCode()}")
          try {
            flowPromise = promise
            if (!updateManager.startUpdateFlowForResult(info, AppUpdateType.FLEXIBLE, activity, requestCode)) {
              debug("start flow rejected")
              flowPromise = null
              promise.resolve("failed")
            }
          } catch (error: Exception) {
            debug("start exception type=${error.javaClass.simpleName}")
            flowPromise = null
            promise.resolve("failed")
          }
        }.addOnFailureListener { debug("start check failed type=${it.javaClass.simpleName}"); promise.resolve("failed") }
      }
    }
    AsyncFunction("complete") { promise: Promise ->
      val updateManager = manager
      debug("complete requested manager=${updateManager != null}")
      if (updateManager == null) promise.resolve(false)
      else updateManager.completeUpdate().addOnSuccessListener { debug("complete accepted"); promise.resolve(true) }
        .addOnFailureListener { debug("complete failed type=${it.javaClass.simpleName}"); promise.resolve(false) }
    }
  }
}
