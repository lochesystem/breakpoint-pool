package com.lochesystem.breakpointpool;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.Transformer;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "PoolFiles")
public class PoolFiles extends Plugin {
    private File pending;
    private Transformer converter;

    @PluginMethod
    public void send(PluginCall call) {
        String mime = call.getString("mime", "");
        String data = call.getString("data", "");
        boolean card = "image/png".equals(mime);
        boolean webm = "video/webm".equals(mime);
        if ((!card && !webm && !"video/mp4".equals(mime)) || data.isEmpty() || data.length() > 24000000) {
            call.reject("Invalid export");
            return;
        }
        if (converter != null || pending != null) {
            call.reject("Busy");
            return;
        }
        try {
            File dir = new File(getContext().getCacheDir(), "pool-exports");
            dir.mkdirs();
            File[] files = dir.listFiles();
            if (files != null) for (File file : files) {
                if (file.lastModified() < System.currentTimeMillis() - 86400000L) file.delete();
            }
            String name = (card ? "Breakpoint-Card-" : "Breakpoint-Replay-") + System.currentTimeMillis();
            File src = new File(dir, name + (card ? ".png" : webm ? ".webm" : ".mp4"));
            try (FileOutputStream out = new FileOutputStream(src)) {
                out.write(Base64.decode(data, Base64.DEFAULT));
            }
            getActivity().runOnUiThread(() -> {
                if (webm) convert(call, src, new File(dir, name + ".mp4"));
                else present(call, src, mime);
            });
        } catch (Exception e) {
            call.reject("Could not create file", e);
        }
    }

    // Some WebViews only provide VP8/Opus. Prefer AVC/AAC for messaging apps.
    private void convert(PluginCall call, File src, File mp4) {
        try {
            converter = new Transformer.Builder(getContext())
                .setVideoMimeType(MimeTypes.VIDEO_H264)
                .setAudioMimeType(MimeTypes.AUDIO_AAC)
                .addListener(new Transformer.Listener() {
                    @Override
                    public void onCompleted(Composition c, ExportResult result) {
                        converter = null;
                        src.delete();
                        present(call, mp4, "video/mp4");
                    }
                    @Override
                    public void onError(Composition c, ExportResult result, ExportException error) {
                        converter = null;
                        mp4.delete();
                        present(call, src, "video/webm");
                    }
                }).build();
            converter.start(MediaItem.fromUri(Uri.fromFile(src)), mp4.getAbsolutePath());
        } catch (RuntimeException e) {
            converter = null;
            present(call, src, "video/webm");
        }
    }

    private void present(PluginCall call, File file, String mime) {
        try {
            if (call.getBoolean("save", false)) {
                pending = file;
                Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT).setType(mime)
                    .addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE, file.getName());
                startActivityForResult(call, save, "saveResult");
                return;
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName()+".fileprovider", file);
            Intent share = new Intent(Intent.ACTION_SEND).setType(mime)
                .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            share.setClipData(ClipData.newRawUri("Breakpoint", uri));
            getActivity().startActivity(Intent.createChooser(share, "Breakpoint"));
            call.resolve();
        } catch (Exception e) {
            pending = null;
            call.reject("File action failed", e);
        }
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        File file = pending;
        pending = null;
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.resolve();
            return;
        }
        Uri uri = result.getData().getData();
        new Thread(() -> {
            try (FileInputStream in = new FileInputStream(file);
                 OutputStream out = getContext().getContentResolver().openOutputStream(uri)) {
                byte[] buffer = new byte[65536];
                int n;
                while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
                out.flush();
                call.resolve();
            } catch (Exception e) {
                call.reject("Save failed", e);
            }
        }).start();
    }
}
