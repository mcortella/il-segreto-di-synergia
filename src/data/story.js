// Witty Italian puzzle logic, verb responses, item combinations & dynamic hints

export async function handleItemCombine(ctx, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'cialda+tazza') {
    await ctx.say('marco', 'Non sono così disperato da mangiare la cialda a crudo nella tazza. Mi serve la macchina del caffè.');
    return;
  }
  if (pair === 'caffe+modulo_b27') {
    await ctx.say('marco', 'Macchiare un modulo burocratico col caffè… tentante, ma Silvia mi licenzierebbe in modalità "agile".');
    return;
  }
  if (pair === 'postit_password+token_usb') {
    await ctx.say('marco', 'Mi serve il Terminale Deploy per usarli insieme!');
    return;
  }
  await ctx.say('marco', 'Combinare questi due oggetti violerebbe almeno tre policy ISO e la mia dignità.');
}

export async function handleAction(ctx, roomId, hotspotId, verb, item) {
  const f = ctx.state.flags;

  // Room transitions first
  if (roomId === 'open_space' && hotspotId === 'porta_hr' && (verb === 'vai' || verb === 'apri' || verb === 'usa' || verb === 'spingi')) {
    await ctx.changeRoom('hr_office', 120, 224, 'right');
    if (!f.visitedHrOnce) {
      f.visitedHrOnce = true;
      await ctx.say('silvia', 'Benvenuto nell\'Happy Place, Marco! Ricorda: ogni problema è un\'opportunità travestita da straordinario non pagato!');
    }
    return;
  }

  if (roomId === 'hr_office' && hotspotId === 'porta_open_space' && (verb === 'vai' || verb === 'apri' || verb === 'usa' || verb === 'spingi')) {
    await ctx.changeRoom('open_space', 524, 226, 'left');
    return;
  }

  // ===== OPEN SPACE =====
  if (roomId === 'open_space') {
    switch (hotspotId) {
      case 'armadietto': {
        if (verb === 'esamina') {
          if (!f.cabinetOpen) {
            await ctx.say('marco', 'Il mio armadietto personale. Contiene sogni infranti e forse una tazza pulita… o quasi.');
          } else if (!f.tookMug) {
            await ctx.say('marco', 'C\'è la mia vecchia tazza "World\'s Okayest Dev"!');
          } else {
            await ctx.say('marco', 'Solo polvere e il manuale cartaceo di Windows Vista.');
          }
        } else if (verb === 'apri' || verb === 'tira' || verb === 'usa') {
          if (!f.cabinetOpen) {
            f.cabinetOpen = true;
            ctx.playUseAnim();
            ctx.audio.playLocker(true);
            await ctx.say('marco', 'Aperto! Ehi, c\'è la mia tazza aziendale. Meglio prenderla.');
          } else if (!f.tookMug) {
            f.tookMug = true;
            ctx.playUseAnim();
            ctx.addItem('tazza');
            await ctx.say('marco', 'Ho recuperato la tazza "World\'s Okayest Dev". Un cimelio di famiglia.');
          } else {
            await ctx.say('marco', 'È già aperto e vuoto. Come il budget per gli aumenti.');
          }
        } else if (verb === 'chiudi' && f.cabinetOpen) {
          f.cabinetOpen = false;
          ctx.audio.playLocker(false);
          await ctx.say('marco', 'Richiuso. Sicurezza fisica al top.');
        } else if (verb === 'prendi') {
          if (!f.cabinetOpen) {
            await ctx.say('marco', 'Prima dovrei aprirlo.');
          } else if (!f.tookMug) {
            f.tookMug = true;
            ctx.playUseAnim();
            ctx.addItem('tazza');
            await ctx.say('marco', 'Presa la tazza aziendale!');
          } else {
            await ctx.say('marco', 'Non ci entra in tasca un armadietto intero. E poi è proprietà della Synergia.');
          }
        } else {
          await ctx.say('marco', 'L\'armadietto è indifferente al mio approccio.');
        }
        return;
      }

      case 'ficus': {
        if (verb === 'esamina') {
          if (!f.ficusPushed) {
            await ctx.say('marco', 'Un ficus morente. Sembra quasi che qualcuno ci abbia nascosto qualcosa di luccicante dietro il vaso…');
          } else if (!f.tookPod) {
            await ctx.say('marco', 'Dietro il vaso c\'è una leggendaria Cialda Monorigine dorata!');
          } else {
            await ctx.say('marco', 'Il ficus ha la mia stessa energia vitale il venerdì alle 17:50.');
          }
        } else if (verb === 'spingi' || verb === 'tira' || verb === 'usa') {
          if (!f.ficusPushed) {
            f.ficusPushed = true;
            ctx.playUseAnim();
            ctx.audio.playPickup();
            await ctx.say('marco', 'Sposto il ficus… ma guarda! Un Senior aveva nascosto una Cialda Monorigine qui dietro!');
          } else {
            await ctx.say('marco', 'Lasciamolo in pace, poveretto.');
          }
        } else if (verb === 'prendi') {
          if (!f.ficusPushed) {
            f.ficusPushed = true;
            f.tookPod = true;
            ctx.playUseAnim();
            ctx.addItem('cialda');
            await ctx.say('marco', 'Spostando il ficus ho trovato una Cialda Monorigine segreta! Il tesoro degli sviluppatori!');
          } else if (!f.tookPod) {
            f.tookPod = true;
            ctx.playUseAnim();
            ctx.addItem('cialda');
            await ctx.say('marco', 'Presa la Cialda Monorigine! Questa vale oro.');
          } else {
            await ctx.say('marco', 'Non posso rubare la pianta. È iscritta come "benefit ambiente green".');
          }
        } else if (verb === 'parla') {
          await ctx.say('marco', 'Tieni duro, amico. Almeno tu non devi aggiornare i timesheet.');
        } else {
          await ctx.say('marco', 'Il ficus mi guarda con foglie afflosciate.');
        }
        return;
      }

      case 'lavagna': {
        if (verb === 'esamina' || verb === 'usa') {
          await ctx.say('marco', 'Il grafico burndown dello sprint punta dritto verso il cielo. Come la mia ansia.');
          await ctx.say('marco', 'Un post-it dice: "REGOLA D\'ORO: Silvia firma solo con un vero caffè Arabica in mano".');
        } else if (verb === 'prendi') {
          await ctx.say('marco', 'Se porto via la lavagna, i manager non sapranno più dove disegnare frecce verso l\'alto.');
        } else if (verb === 'spingi' || verb === 'tira') {
          await ctx.say('marco', 'È inchiodata al muro. Proprio come le scadenze impossibili.');
        } else {
          await ctx.say('marco', 'Non c\'è nulla da fare con la lavagna agile.');
        }
        return;
      }

      case 'macchina_caffe': {
        if (verb === 'esamina') {
          if (f.coffeeBrewed) {
            await ctx.say('marco', 'La macchina fuma ancora soddisfatta. Ha dato il meglio di sé per oggi.');
          } else if (f.podInserted) {
            await ctx.say('marco', 'La Cialda Monorigine è inserita! Ora mi serve una tazza per far scendere il caffè.');
          } else {
            await ctx.say('marco', '"Espresso Synergy 3000". È senza cialda… e giuro che una volta ne è uscito brodo di pollo.');
          }
        } else if (item === 'cialda' && (verb === 'usa' || verb === 'dai')) {
          if (!f.podInserted) {
            f.podInserted = true;
            ctx.playUseAnim();
            ctx.removeItem('cialda');
            ctx.audio.playPickup();
            await ctx.say('marco', 'Cialda Monorigine inserita! Ora manca solo una tazza per raccogliere questo nettare.');
          } else {
            await ctx.say('marco', 'C\'è già una cialda dentro!');
          }
        } else if (item === 'tazza' && (verb === 'usa' || verb === 'dai')) {
          if (!f.podInserted) {
            ctx.audio.playError();
            await ctx.say('marco', 'Se premo adesso esce solo acqua tiepida con retrogusto di burnout. Mi serve una cialda vera!');
          } else if (!f.coffeeBrewed) {
            f.coffeeBrewed = true;
            ctx.playUseAnim();
            ctx.removeItem('tazza');
            ctx.addItem('caffe');
            ctx.audio.playCoffee();
            ctx.spawnSteam(228, 92);
            await ctx.say('marco', 'Sssshhh… glorioso espresso bollente 100% Arabica! L\'odore è così buono che mi viene quasi voglia di fatturare.');
          } else {
            await ctx.say('marco', 'Ho già preparato il caffè!');
          }
        } else if (verb === 'usa' || verb === 'spingi') {
          if (!f.podInserted) {
            ctx.audio.playError();
            await ctx.say('marco', 'Vuota. Serve una cialda degna di questo nome.');
          } else if (!f.coffeeBrewed) {
            await ctx.say('marco', 'Mi serve una tazza prima di avviare l\'erogazione, a meno che non voglia ustionarmi le mani.');
          } else {
            await ctx.say('marco', 'Ha già dato tutto per questo venerdì.');
          }
        } else {
          await ctx.say('marco', 'La macchina del caffè emette un borbottio minaccioso.');
        }
        return;
      }

      case 'stampante': {
        if (verb === 'esamina') {
          if (f.printerJammed) {
            await ctx.say('marco', 'Display: "INCEPPAMENTO CARTA: Modulo B-27 bloccato dentro. Inserire consulente disperato."');
          } else if (!f.tookForm) {
            await ctx.say('marco', 'Il Modulo B-27 fa capolino dal vassoio! Basta prenderlo.');
          } else {
            await ctx.say('marco', 'Miracolo: per una volta la stampante non ha chiesto il toner ciano.');
          }
        } else if (verb === 'spingi' || verb === 'usa') {
          if (f.printerJammed) {
            f.printerJammed = false;
            ctx.playUseAnim();
            ctx.audio.playStamp();
            ctx.showStampEffect('CLANK! SBLOCCATA!', '#ffd166');
            await ctx.say('marco', 'Una pacca tecnica calibrata secondo gli standard ISO… e voilà! Il Modulo B-27 è uscito!');
          } else if (!f.tookForm) {
            f.tookForm = true;
            ctx.playUseAnim();
            ctx.addItem('modulo_b27');
            await ctx.say('marco', 'Preso il Modulo B-27! Ora devo portarlo a Silvia in HR.');
          } else {
            await ctx.say('marco', 'Meglio non stuzzicarla di nuovo.');
          }
        } else if (verb === 'prendi') {
          if (f.printerJammed) {
            ctx.audio.playError();
            await ctx.say('marco', 'È incastrato dentro! Forse un colpo ben assestato ("Spingi") risolverà il problema come nel 1998.');
          } else if (!f.tookForm) {
            f.tookForm = true;
            ctx.playUseAnim();
            ctx.addItem('modulo_b27');
            await ctx.say('marco', 'Preso il Modulo B-27!');
          } else {
            await ctx.say('marco', 'La stampante pesa come un monolite aziendale.');
          }
        } else if (verb === 'parla') {
          await ctx.say('marco', 'Ti prego, non odiarmi oggi… *BEEP BEEP* …mi odia.');
        } else {
          await ctx.say('marco', 'È una stampante d\'ufficio: reagisce solo alla violenza moderata.');
        }
        return;
      }

      case 'terminale_deploy': {
        if (item === 'token_usb' && (verb === 'usa' || verb === 'dai')) {
          f.tokenInserted = true;
          ctx.playUseAnim();
          ctx.removeItem('token_usb');
          ctx.audio.playPickup();
          ctx.showStampEffect('TOKEN USB OK!', '#38e89e');
          await ctx.say('marco', 'Token USB "PROD" inserito! Il server lampeggia soddisfatto.');
          if (f.passwordEntered) {
            await runFinale(ctx);
          } else {
            await ctx.say('marco', 'Ora mi chiede solo la Password di Produzione… chissà dove l\'hanno scritta.');
          }
          return;
        }
        if (item === 'postit_password' && (verb === 'usa' || verb === 'dai')) {
          if (!f.tokenInserted) {
            ctx.audio.playError();
            await ctx.say('marco', 'Prima serve il Token USB "PROD" di Silvia! Senza chiave hardware il terminale non accetta la password.');
          } else {
            f.passwordEntered = true;
            ctx.playUseAnim();
            ctx.removeItem('postit_password');
            await runFinale(ctx);
          }
          return;
        }
        if (item === 'modulo_b27' || item === 'caffe') {
          await ctx.say('marco', 'Avvicinare questo oggetto a un server di produzione sarebbe una pessima idea perfino per la Synergia.');
          return;
        }
        if (verb === 'esamina' || verb === 'usa') {
          if (!f.tokenInserted) {
            await ctx.say('marco', 'Schermo rosso acceso: "DEPLOY BLOCCATO — Inserire Token USB PROD e Password Admin."');
          } else {
            await ctx.say('marco', 'Il Token USB è inserito! Manca solo la Password di Produzione.');
          }
        } else {
          await ctx.say('marco', 'Non tocco la console a caso di venerdì alle 17:55.');
        }
        return;
      }

      case 'lettore_badge': {
        if (verb === 'esamina' || verb === 'usa') {
          await ctx.say('marco', 'Dice: "OPEN DOOR POLICY — Acceso libero 9-18". È incredibilmente rotto sul verde. Un raro bug a nostro favore!');
        } else {
          await ctx.say('marco', 'Meglio non ripararlo prima di entrare in HR.');
        }
        return;
      }

      case 'porta_hr': {
        await ctx.say('marco', 'La porta dell\'Ufficio HR. Dall\'altra parte regnano i post-it pastel e i "ne parliamo lunedì".');
        return;
      }
    }
  }

  // ===== HR OFFICE =====
  if (roomId === 'hr_office') {
    switch (hotspotId) {
      case 'silvia': {
        if (item === 'caffe' && (verb === 'dai' || verb === 'usa')) {
          f.silviaHasCoffee = true;
          ctx.playUseAnim();
          ctx.removeItem('caffe');
          ctx.setSilviaAnim('sip', 4.5);
          ctx.audio.playCoffee();
          await ctx.say('silvia', '*SORS* …OH. MIO. DIO!! Arabica vera! Non cicoria dell\'open space!');
          await ctx.say('silvia', 'Marco, sei appena salito nel quadrante magico dei talenti high-potential!');
          if (f.silviaHasForm && !f.silviaGaveToken) {
            await giveTokenSequence(ctx, f);
          } else if (!f.silviaGaveToken) {
            await ctx.say('silvia', 'Passami il Modulo B-27 e te lo approvo alla velocità della luce!');
          }
          return;
        }
        if (item === 'modulo_b27' && (verb === 'dai' || verb === 'usa')) {
          f.silviaHasForm = true;
          ctx.playUseAnim();
          ctx.removeItem('modulo_b27');
          ctx.audio.playPickup();
          await ctx.say('silvia', 'Oh, un vero Modulo B-27 cartaceo! Mi scende una lacrimuccia di nostalgia burocratica.');
          if (f.silviaHasCoffee && !f.silviaGaveToken) {
            await giveTokenSequence(ctx, f);
          } else {
            await ctx.say('silvia', 'Lo tengo qui… ma senza un caffè decente il mio braccio non ha la forza di alzare il timbro!');
          }
          return;
        }
        if (item === 'caramella' && (verb === 'dai' || verb === 'usa')) {
          await ctx.say('silvia', 'Oh no tesoro, quella è per il tuo benessere olistico! Mangiala durante una call di 3 ore.');
          return;
        }
        if (item === 'tazza' && (verb === 'dai' || verb === 'usa')) {
          await ctx.say('silvia', 'Una tazza vuota? Che metafora crudele del mio venerdì sera, Marco.');
          return;
        }
        if (verb === 'esamina') {
          await ctx.say('marco', 'Silvia, Senior HR Business Partner. Ha un sorriso così perfetto da mettere in crisi i server.');
        } else if (verb === 'parla') {
          if (f.silviaGaveToken) {
            await ctx.say('silvia', 'Hai già il Token, Marco! Vai a salvare il fatturato prima delle 18:00!');
          } else {
            await ctx.openSilviaDialog();
          }
        } else if (verb === 'prendi') {
          await ctx.say('marco', 'Credo che ci siano almeno quattro corsi obbligatori sulla sicurezza contro questa azione.');
        } else {
          await ctx.say('marco', 'Meglio parlarci civilmente.');
        }
        return;
      }

      case 'bacheca_hr': {
        if (verb === 'esamina' || verb === 'usa') {
          if (!f.tookPassword) {
            await ctx.say('marco', 'Avviso gigante: "CYBERSECURITY FIRST: MAI scrivere le password su un post-it!"');
            await ctx.say('marco', '…e proprio qui sotto c\'è un post-it giallo con la password di produzione. Poesia pura.');
          } else {
            await ctx.say('marco', 'Tutte le richieste di ferie di agosto hanno un timbro rosso enorme: "NO (ma con affetto)".');
          }
        } else {
          await ctx.say('marco', 'Una bacheca piena di buone intenzioni e regole ignorate.');
        }
        return;
      }

      case 'postit_password': {
        if (verb === 'esamina') {
          await ctx.say('marco', 'C\'è scritto in stampatello: "PROD PASS: ForzaSynergia!2024". Geniale.');
        } else if (verb === 'prendi' || verb === 'usa' || verb === 'tira') {
          f.tookPassword = true;
          ctx.playUseAnim();
          ctx.addItem('postit_password');
          await ctx.say('marco', 'Preso il Post-it Password! "ForzaSynergia!2024". Il reparto sicurezza starà piangendo in un angolo.');
        }
        return;
      }

      case 'poster_hr': {
        if (verb === 'esamina') {
          await ctx.say('marco', 'Un poster mostra una montagna stilizzata e una freccia che sale. Significa: "Fatturare di più, dormire di meno".');
        } else {
          await ctx.say('marco', 'Mi sento già meno motivato solo a guardarli.');
        }
        return;
      }

      case 'ciotola_caramelle': {
        if (verb === 'esamina') {
          await ctx.say('marco', 'Caramelle alla menta del "Welfare Aziendale". L\'unico benefit sopravvissuto ai tagli del Q3.');
        } else if (verb === 'prendi' || verb === 'usa') {
          if (!f.silviaAskedCandy && !f.silviaGaveToken) {
            await ctx.say('silvia', 'Uh-uh! Prima chiedimi il permesso, Marco! Rispettiamo la governance della ciotola.');
          } else if (!f.tookCandy) {
            f.tookCandy = true;
            ctx.playUseAnim();
            ctx.addItem('caramella');
            await ctx.say('marco', 'Ho preso una Caramella Welfare! Un piccolo passo per me, un costo extra da 0,04€ per il bilancio.');
          } else {
            await ctx.say('marco', 'Una sola per dipendente. Silvia ha gli occhi a raggi X.');
          }
        }
        return;
      }

      case 'scrivania_hr': {
        if (verb === 'esamina') {
          await ctx.say('marco', 'Un portatile immacolato, un timbro di legno minaccioso e zero ticket aperti. Deve essere bello lavorare in HR.');
        } else if (verb === 'prendi') {
          await ctx.say('silvia', 'Giù le mani dal Sacro Timbro, Marco!');
        } else {
          await ctx.say('marco', 'Meglio non lasciare impronte digitali sulla scrivania dell\'HR.');
        }
        return;
      }

      case 'schedario_hr': {
        if (verb === 'esamina' || verb === 'apri' || verb === 'usa') {
          await ctx.say('marco', 'Chiuso a chiave. Contiene il mitico fascicolo "Aumenti Promessi nel 2021".');
        } else {
          await ctx.say('marco', 'Non si muove di un millimetro.');
        }
        return;
      }

      case 'finestra_hr': {
        if (verb === 'esamina') {
          await ctx.say('marco', 'Fuori c\'è il tramonto, la libertà, l\'aperitivo… e io sono qui a mendicare un timbro.');
        } else if (verb === 'apri') {
          await ctx.say('marco', 'Bloccata per "sicurezza aziendale". Cioè per non far scappare i consulenti.');
        } else {
          await ctx.say('marco', 'Lasciamola chiusa.');
        }
        return;
      }

      case 'porta_open_space': {
        await ctx.say('marco', 'Riporta all\'Open Space. Il profumo di ansia e tastiere meccaniche mi chiama.');
        return;
      }
    }
  }

  await ctx.say('marco', 'Non succede nulla. Strano, di solito si rompe qualcosa.');
}

async function giveTokenSequence(ctx, f) {
  f.silviaGaveToken = true;
  ctx.setSilviaAnim('stamp', 3.4);
  ctx.audio.playStamp();
  ctx.showStampEffect('APPROVATO!', '#38e89e');
  await ctx.sleep(650);
  await ctx.say('silvia', 'SBAM! Approvato! Ecco il Token USB "PROD"! Che bel momento di cross-functional synergy!');
  ctx.addItem('token_usb');
  await ctx.say('marco', 'Fantastico! Ora torno al Terminale Deploy nell\'Open Space!');
}

export async function runFinale(ctx) {
  ctx.audio.playStamp();
  ctx.showStampEffect('DEPLOY IN CORSO...', '#80edff');
  await ctx.say('system', 'Connessione al server di produzione… Password accettata: ForzaSynergia!2024');
  await ctx.say('system', 'Caricamento Synergia Cloud 4.0… 99%… 100%!');
  await ctx.say('marco', 'SÌ!! CE L\'HO FATTA! Ore 17:58! Sono un eroe!');
  await ctx.sleep(450);
  ctx.audio.playError();
  await ctx.say('system', 'Nuova email dal Cliente: "Ottimo! Ma il bottone blu lo preferiamo verde acqua… potete farlo entro le 18:05?"');
  await ctx.say('marco', '…');
  await ctx.say('marco', 'Qualcuno conosce un buon volo per il Nepal?');
  await ctx.triggerVictory();
}

export function getCurrentHint(state) {
  const f = state.flags;
  if (!f.talkedToken) {
    return 'Passa dalla porta di vetro a destra dell\'Open Space per entrare nell\'Ufficio HR e parlare con Silvia!';
  }
  if (!f.tookForm && !f.silviaHasForm) {
    if (f.printerJammed) {
      return 'Il Modulo B-27 è incastrato nella Stampante Multifunzione dell\'Open Space. Prova a usare "Spingi" sulla stampante come un vero tecnico IT!';
    }
    return 'Raccogli il Modulo B-27 spuntato fuori dalla Stampante nell\'Open Space.';
  }
  if (!f.coffeeBrewed && !f.silviaHasCoffee) {
    if (!f.tookMug && !f.podInserted) {
      return 'Silvia vuole un vero caffè! Apri l\'Armadietto Aziendale per prendere la tazza e sposta/spingi il Ficus Morente per trovare la Cialda Monorigine.';
    }
    if (!f.tookMug) {
      return 'Apri l\'Armadietto Aziendale a sinistra nell\'Open Space per recuperare la tazza!';
    }
    if (!f.podInserted && !f.tookPod) {
      return 'Spingi il Ficus Morente accanto all\'armadietto: qualcuno ci ha nascosto una cialda di caffè speciale.';
    }
    if (!f.podInserted) {
      return 'Usa la Cialda Monorigine sulla Macchina del Caffè nell\'Open Space!';
    }
    return 'Ora usa la Tazza Aziendale sulla Macchina del Caffè per preparare l\'espresso bollente!';
  }
  if (!f.silviaGaveToken) {
    if (!f.silviaHasCoffee) {
      return 'Vai nell\'Ufficio HR e usa/dai il Caffè Bollente a Silvia!';
    }
    return 'Vai nell\'Ufficio HR e dai il Modulo B-27 a Silvia per ottenere il Token USB "PROD"!';
  }
  if (!f.tookPassword) {
    return 'Guarda bene la Bacheca HR accanto alla porta dell\'ufficio di Silvia: c\'è un Post-it giallo sospetto…';
  }
  if (!f.tokenInserted) {
    return 'Torna nell\'Open Space e usa il Token USB "PROD" sul Terminale Deploy (i due monitor accesi).';
  }
  return 'Usa il Post-it Password sul Terminale Deploy per completare il Capitolo 1!';
}
