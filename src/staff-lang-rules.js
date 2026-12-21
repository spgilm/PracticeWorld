/** Staff language: rule lines shared by several states, region names and state names not yet split out.
 * Each state's own rows live in src/states/<code>-lang.js. Rows are "English|Español|Português|Kreyòl ayisyen". Machine-assisted; needs native-speaker review. */
(globalThis.staffLanguageRows ||= []).push(...String.raw`
In an emergency, call 911 first.|En una emergencia, llame primero al 911.|Em uma emergência, ligue primeiro para o 911.|Nan yon ijans, rele 911 an premye.
An incident report never replaces an abuse report.|Un informe de incidente nunca reemplaza un informe de abuso.|Um relatório de incidente nunca substitui uma denúncia de abuso.|Yon rapò ensidan pa janm ranplase yon rapò abi.
Tell your supervisor right away, so your agency can meet the deadline.|Avise a su supervisor de inmediato, para que su agencia pueda cumplir el plazo.|Avise o seu supervisor imediatamente, para que a sua agência possa cumprir o prazo.|Fè sipèvizè ou a konnen touswit, pou ajans ou a ka respekte limit tan an.
If your certification has expired, don’t give medication until it is renewed.|Si su certificación venció, no dé medicamentos hasta que la renueve.|Se a sua certificação venceu, não dê medicamentos até renová-la.|Si sètifika ou a ekspire, pa bay medikaman jiskaske yo renouvle l.
Your skills are checked again every year.|Sus habilidades se vuelven a evaluar cada año.|As suas habilidades são avaliadas de novo todos os anos.|Yo reevalye ladrès ou yo chak ane.
Follow your agency’s medication policy and its nurse’s instructions.|Siga la política de medicamentos de su agencia y las instrucciones de su enfermera.|Siga a política de medicação da sua agência e as instruções da enfermeira.|Swiv politik medikaman ajans ou a ak enstriksyon enfimyè li a.
`.trim().split("\n"));
