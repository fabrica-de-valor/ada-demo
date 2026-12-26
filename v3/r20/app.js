/* página de uma rodada anterior, abre a atual */
if (!/[?&]r=22/.test(location.search)) location.replace(location.pathname + '?r=22' + location.hash);
