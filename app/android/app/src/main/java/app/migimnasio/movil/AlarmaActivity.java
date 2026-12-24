package app.migimnasio.movil;

import android.app.KeyguardManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

/** Lo que se ve al acabar el descanso con el teléfono bloqueado. No enseña ningún otro dato tuyo. */
public class AlarmaActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        setContentView(R.layout.alarma);
        TextView despues = findViewById(R.id.despues);
        String texto = AlarmaDescanso.datos(this).getString("despues", "");
        despues.setText(texto);
        despues.setVisibility(texto.isEmpty() ? View.GONE : View.VISIBLE);
        findViewById(R.id.cerrar).setOnClickListener((v) -> {
            AlarmaDescanso.callar(this);
            finish();
        });
        findViewById(R.id.seguir).setOnClickListener((v) -> {
            AlarmaDescanso.callar(this);
            desbloquear();
        });
    }

    /** La app nunca se abre sin desbloquear: primero Android pide tu huella o tu clave. */
    private void desbloquear() {
        KeyguardManager bloqueo = getSystemService(KeyguardManager.class);
        if (!bloqueo.isKeyguardLocked()) {
            abrir();
            return;
        }
        bloqueo.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
            @Override
            public void onDismissSucceeded() {
                abrir();
            }
        });
    }

    private void abrir() {
        startActivity(MainActivity.intencion(this, "/entrenar").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        finish();
    }
}
