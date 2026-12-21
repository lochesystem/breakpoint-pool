package com.lochesystem.breakpointpool;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Keep the sensor off during gameplay, in other apps and when motion is reduced.
@CapacitorPlugin(name = "MenuTilt")
public class MenuTilt extends Plugin implements SensorEventListener {
    private SensorManager manager;
    private Sensor gravity;
    private boolean wanted, foreground, listening;
    private long last;

    @Override
    public void load() {
        manager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (manager == null) return;
        gravity = manager.getDefaultSensor(Sensor.TYPE_GRAVITY);
        if (gravity == null) gravity = manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
    }

    @PluginMethod
    public void enabled(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            wanted = call.getBoolean("on", false);
            sync();
            call.resolve();
        });
    }

    private void sync() {
        boolean enable = wanted && foreground && gravity != null;
        if (enable == listening) return;
        if (enable) {
            listening = manager.registerListener(this, gravity, 40000);
        } else {
            manager.unregisterListener(this);
            listening = false;
        }
    }

    @Override protected void handleOnResume() { foreground = true; sync(); }
    @Override protected void handleOnPause() { foreground = false; sync(); }
    @Override protected void handleOnDestroy() { wanted = false; sync(); }
    @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (!listening || event.timestamp - last < 30000000L) return;
        last = event.timestamp;
        JSObject sample = new JSObject();
        sample.put("x", -event.values[0] / SensorManager.GRAVITY_EARTH);
        sample.put("y", event.values[1] / SensorManager.GRAVITY_EARTH);
        sample.put("z", event.values[2] / SensorManager.GRAVITY_EARTH);
        notifyListeners("tilt", sample);
    }
}
