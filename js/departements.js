let DEPS = [], MEM = [];
boot('departements', 'Départements', async () => { $('#add').onclick = () => edit(); await load(); });
async function load() {
  [DEPS, MEM] = await Promise.all([
    fetchAll(() => sb.from('departements').select('*').order('nom')),
    fetchAll(() => sb.from('membres').select('id,matricule,nom_prenoms,telephone,departement_id').eq('archive', false).order('nom_prenoms').order('id'))]);
  $('#list').innerHTML = table(['Département', 'Responsable', 'Membres', 'Actions'], DEPS.map(d => [`<b>${esc(d.nom)}</b>`, esc(d.responsable || '—'), MEM.filter(m => m.departement_id === d.id).length,
    `<button class="btn sm ghost" onclick="voir('${d.id}')">Voir les membres</button><button class="btn sm ghost" onclick="edit('${d.id}')">Modifier</button>` + (isResp() ? `<button class="btn sm red" onclick="del('${d.id}')">Supprimer</button>` : '')]), 'Aucun département. Créez le premier.');
}
function voir(id) {
  const d = DEPS.find(x => x.id === id), L = MEM.filter(m => m.departement_id === id);
  openModal(`${d.nom} (${L.length})`, table(['Membre', 'Téléphone'], L.map(m => [lienMembre(m), esc(m.telephone || '—')]), 'Aucun membre dans ce département.'));
}
function edit(id) {
  const d = id ? DEPS.find(x => x.id === id) : {};
  const b = openModal(id ? 'Modifier le département' : 'Nouveau département', `<label class="f"><span>Nom du département *</span><input name="nom"></label><label class="f"><span>Responsable</span><input name="responsable"></label>
    <div class="foot"><span></span><button class="btn" id="ok">Enregistrer</button></div>`);
  fillForm(b, d);
  $('#ok', b).onclick = () => run(async () => { const f = formData(b); if (!f.nom) return toast('Le nom est obligatoire.', 'bad');
    const { error } = id ? await sb.from('departements').update(f).eq('id', id) : await sb.from('departements').insert(f);
    if (error) throw new Error(error.code === '23505' ? 'Ce département existe déjà.' : error.message);
    closeModal(); toast('Département enregistré.'); await load(); });
}
async function del(id) { if (!confirm('Supprimer ce département ? Les membres concernés resteront enregistrés, sans département.')) return;
  await run(async () => { const { error } = await sb.from('departements').delete().eq('id', id); if (error) throw error; toast('Département supprimé.'); await load(); }); }
