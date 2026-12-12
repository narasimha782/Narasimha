package com.mintx.worktrack;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState){registerPlugin(NativeBack.class);registerPlugin(ReportFiles.class);super.onCreate(savedInstanceState);}
}
