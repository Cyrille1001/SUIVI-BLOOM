let MEM = [], VIS = [];
const MOTIFS = ['Maladie', 'Absence prolongée', 'Difficultés familiales', 'Encouragement spirituel', 'Prise de nouvelles', 'Nouveau membre', 'Autre'];
boot('visites', 'Actions à mener', async () => {
  await load(); draw(); $('#add').onclick = () => edit();
  const m = new URLSearchParams(location.search).get('membre'); if (m) edit(null, m);
});
async function load() {
  [MEM, VIS] = await Promise.all([
    fetchAll(() => sb.from('membres').select('id,matricule,nom_prenoms,telephone,date_integration').eq('archive', false).order('nom_prenoms').order('id')),
    fetchAll(() => sb.from('visites').select('*').order('date_visite', { ascending: false }).order('id'))]);
}
const nm = id => MEM.find(m => m.id === id);
function draw() {
  $('#pane-his').innerHTML = `<div class="bar"><input id="vq" placeholder="Rechercher un membre…"><select id="vt"><option value="">Tous les types</option><option value="appel">Appels</option><option value="visite">Visites</option></select><select id="vm"><option value="">Tous les motifs</option>${MOTIFS.map(m => `<option>${m}</option>`).join('')}</select></div><div class="panel" id="vl"></div>`;
  const list = () => { const q = $('#vq').value.toLowerCase(), mo = $('#vm').value, ty = $('#vt').value;
    $('#vl').innerHTML = table(['Date', 'Membre', 'Type', 'Motif', 'Lieu', 'Compte rendu', 'Besoins', 'Suite à donner', 'Prochaine', ''],
      VIS.filter(v => (!mo || v.motif === mo) && (!ty || (v.type_action || 'visite') === ty) && (nm(v.membre_id)?.nom_prenoms || '').toLowerCase().includes(q)).map(v => [fmtDate(v.date_visite), nm(v.membre_id) ? lienMembre(nm(v.membre_id)) : '(archivé)', badgeType(v.type_action), esc(v.motif || ''), esc(v.lieu || ''), esc(v.compte_rendu || ''), esc(v.besoins || ''), esc(v.actions || ''), fmtDate(v.prochaine_visite),
        `<button class="btn sm ghost" onclick="edit('${v.id}')">Modifier</button>` + (isResp() ? `<button class="btn sm red" onclick="del('${v.id}')">✕</button>` : '')]), 'Aucune action enregistrée.'); };
  $('#vq').oninput = $('#vm').onchange = $('#vt').onchange = list; list();

}
function edit(id, membreId) {
  const v = id ? VIS.find(x => x.id === id) : { date_visite: today(), membre_id: membreId || '', type_action: '' };
  const b = openModal(id ? 'Modifier l\'action à mener' : 'Nouvelle action à mener', `<div class="fg">
    <label class="f full"><span>Membre concerné *</span><select name="membre_id"><option value="">Choisir…</option>${MEM.map(m => `<option value="${m.id}">${esc(m.nom_prenoms)} (${esc(m.matricule)})</option>`).join('')}</select></label>
    <label class="f"><span>Type d'action *</span><select name="type_action"><option value="">Choisir…</option><option value="appel">Appel</option><option value="visite">Visite</option></select></label>
    <label class="f"><span>Date de l'action *</span><input type="date" name="date_visite"></label>
    <label class="f"><span>Motif</span><select name="motif"><option value="">—</option>${MOTIFS.map(m => `<option>${m}</option>`).join('')}</select></label>
    <label class="f"><span>Lieu (si visite)</span><input name="lieu"></label><label class="f"><span>Effectuée par</span><input name="visiteur"></label>
    <label class="f full"><span>Compte rendu</span><textarea name="compte_rendu"></textarea></label><label class="f full"><span>Besoins identifiés</span><textarea name="besoins"></textarea></label>
    <label class="f full"><span>Suite à donner</span><textarea name="actions"></textarea></label><label class="f"><span>Date de la prochaine action</span><input type="date" name="prochaine_visite"></label></div>
    <div class="foot"><span></span><button class="btn" id="ok">Enregistrer</button></div>`, { wide: true });
  fillForm(b, v);
  $('#ok', b).onclick = () => run(async () => { const d = formData(b);
    if (!d.membre_id || !d.type_action || !d.date_visite) return toast('Choisissez le membre, le type d\'action (appel ou visite) et la date.', 'bad');
    const { error } = id ? await sb.from('visites').update(d).eq('id', id) : await sb.from('visites').insert(d); if (error) throw error;
    await logH(d.membre_id, id ? 'Action à mener modifiée' : 'Action à mener enregistrée', `${typeAction(d.type_action)} · ${d.motif || ''} le ${fmtDate(d.date_visite)}`);
    closeModal(); toast('Action enregistrée.'); await load(); draw(); });
}
async function del(id) { if (!confirm('Supprimer cette action ?')) return;
  await run(async () => { const { error } = await sb.from('visites').delete().eq('id', id); if (error) throw error; await load(); draw(); toast('Action supprimée.'); }); }
