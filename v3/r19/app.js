/* página de uma rodada anterior, abre a atual */
if (!/[?&]r=23/.test(location.search)) location.replace(location.pathname + '?r=23' + location.hash);
