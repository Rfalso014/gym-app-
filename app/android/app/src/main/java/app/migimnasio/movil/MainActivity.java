package app.migimnasio.movil;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /** ¿Se está viendo la app? Si es así, la alarma la toca la propia app y Android no repite el sonido. */
    static volatile boolean aLaVista;
    private static final String RUTA = "ruta";
    private static String pendiente;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Siempre antes de super.onCreate
        registerPlugin(TelefonoPlugin.class);
        registerPlugin(ActualizacionesPlugin.class);
        registerPlugin(AnimacionesPlugin.class);
        registerPlugin(AlarmaPlugin.class);
        registerPlugin(TonosPlugin.class);
        registerPlugin(WidgetsPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Con estado guardado, Android está rehaciendo la pantalla: esa orden ya se cumplió
        if (savedInstanceState == null) pendiente = getIntent().getStringExtra(RUTA);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        pendiente = intent.getStringExtra(RUTA);
    }

    @Override
    public void onStart() {
        super.onStart();
        aLaVista = true;
        AlarmaDescanso.callar(this);
    }

    @Override
    public void onStop() {
        aLaVista = false;
        super.onStop();
    }

    /** Pantalla que pidió un widget o un aviso. Se entrega una sola vez; la app comprueba que sea una suya. */
    static String tomarRuta() {
        String r = pendiente;
        pendiente = null;
        return r;
    }

    static Intent intencion(Context c, String ruta) {
        return new Intent(c, MainActivity.class).putExtra(RUTA, ruta);
    }

    static PendingIntent abrir(Context c, String ruta) {
        // Un número distinto por ruta: si no, Android reutiliza el primero para todas
        return PendingIntent.getActivity(c, ruta.hashCode(), intencion(c, ruta).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
