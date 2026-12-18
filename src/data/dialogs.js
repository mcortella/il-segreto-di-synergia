// Branching SCUMM-style dialogue tree for Silvia (Senior HR Business Partner)

export function getSilviaDialogOptions(state) {
  const opts = [];

  if (!state.flags.talkedToken) {
    opts.push({
      id: 'ask_token',
      text: 'Mi serve il Token USB di produzione. È urgente!',
      run: async (ctx) => {
        state.flags.talkedToken = true;
        await ctx.say('marco', 'Silvia, emergenza assoluta! Il cliente vuole il deploy entro le 18:00. Mi serve il Token USB "PROD"!');
        await ctx.say('silvia', 'Oh Marco, adoro il tuo entusiasmo proattivo! Però alle 17:48 siamo in modalità "work-life balance".');
        await ctx.say('marco', 'Il cliente minaccia di non pagare la fattura.');
        await ctx.say('silvia', 'Ah, allora siamo in modalità "sacrificio strategico"! Porta qui un Modulo B-27 cartaceo e ne riparliamo.');
        await ctx.say('marco', 'Un modulo cartaceo? Nel 2026? Dove lo trovo?');
        await ctx.say('silvia', 'L\'ho mandato alla stampante dell\'Open Space. Buona sinergia!');
        ctx.unlockDialogFollowups();
      },
    });
  } else if (!state.flags.silviaGaveToken) {
    opts.push({
      id: 'ask_token_again',
      text: 'Allora questo Token USB "PROD"?',
      run: async (ctx) => {
        await ctx.say('marco', 'Silvia, l\'orologio corre… che mi manca per avere il Token?');
        if (!state.flags.silviaHasCoffee && !state.flags.silviaHasForm) {
          await ctx.say('silvia', 'Il Modulo B-27 dalla stampante dell\'Open Space, tesoro. E sinceramente… un caffè vero per sopravvivere a questo venerdì.');
        } else if (!state.flags.silviaHasCoffee) {
          await ctx.say('silvia', 'Il modulo ce l\'ho già, ma il mio cervello è in down. Portami un caffè decente — NON quella cicoria tossica della macchinetta!');
        } else if (!state.flags.silviaHasForm) {
          await ctx.say('silvia', 'Il caffè era divino! Ora portami il Modulo B-27 dalla stampante dell\'Open Space e te lo timbro subito!');
        }
      },
    });
  }

  opts.push({
    id: 'ask_door',
    text: 'Perché la porta dice "Open Door Policy"?',
    run: async (ctx) => {
      await ctx.say('marco', 'Ho visto che avete la "Open Door Policy". Ma la porta è di vetro blindato.');
      await ctx.say('silvia', 'Esatto! Puoi guardarci sorridere in totale trasparenza mentre neghiamo le tue ferie.');
      await ctx.say('marco', 'Sento già lo spirito di squadra.');
    },
  });

  if (!state.flags.tookCandy && !state.flags.silviaAskedCandy) {
    opts.push({
      id: 'ask_candy',
      text: 'Posso prendere una caramella dalla ciotola?',
      run: async (ctx) => {
        state.flags.silviaAskedCandy = true;
        await ctx.say('marco', 'Quelle caramelle sulla scrivania… posso prenderne una?');
        await ctx.say('silvia', 'Certo! Prendine una sola: il budget welfare Q4 è già sceso dell\'80% per pagare il coach olistico del CEO.');
        await ctx.say('marco', 'Il lusso sfrenato.');
      },
    });
  }

  opts.push({
    id: 'ask_welfare',
    text: 'Come va il piano welfare aziendale?',
    run: async (ctx) => {
      await ctx.say('marco', 'Silvia, si parlava di smart working e aumenti…');
      await ctx.say('silvia', 'Meglio ancora! Abbiamo appena aggiunto un calcio balilla in sala pausa!');
      await ctx.say('marco', 'Sì, ma non abbiamo il tempo di giocarci.');
      await ctx.say('silvia', 'Vedi? Più produttività E meno usura del tavolo. Una win-win!');
    },
  });

  opts.push({
    id: 'bye',
    text: 'Torno a "fare sinergia". A tra poco.',
    endDialog: true,
    run: async (ctx) => {
      await ctx.say('marco', 'Torno a "generare valore".');
      await ctx.say('silvia', 'Ricordati di aggiornare Jira! E sorridi!');
    },
  });

  return opts;
}
