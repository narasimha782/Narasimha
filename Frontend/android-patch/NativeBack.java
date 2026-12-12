package com.mintx.worktrack;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import androidx.activity.OnBackPressedCallback;
@CapacitorPlugin(name="NativeBack")
public class NativeBack extends Plugin {
 @Override public void load(){getActivity().getOnBackPressedDispatcher().addCallback(getActivity(),new OnBackPressedCallback(true){@Override public void handleOnBackPressed(){notifyListeners("back",new JSObject());}});}
 @PluginMethod public void exit(PluginCall call){call.resolve();getActivity().moveTaskToBack(true);}
}
