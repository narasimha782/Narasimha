package com.mintx.worktrack;
import android.content.Intent;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.OutputStream;
@CapacitorPlugin(name="ReportFiles")
public class ReportFiles extends Plugin {
 @PluginMethod public void save(PluginCall call){Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType(call.getString("mime"));intent.putExtra(Intent.EXTRA_TITLE,call.getString("filename"));startActivityForResult(call,intent,"saved");}
 @ActivityCallback private void saved(PluginCall call,ActivityResult result){if(call==null)return;if(result.getResultCode()!=android.app.Activity.RESULT_OK||result.getData()==null){call.reject("Save cancelled");return;}try(OutputStream out=getContext().getContentResolver().openOutputStream(result.getData().getData())){if(out==null)throw new Exception("Cannot open file");out.write(Base64.decode(call.getString("data"),Base64.DEFAULT));call.resolve();}catch(Exception e){call.reject("Cannot save report",e);}}
}
