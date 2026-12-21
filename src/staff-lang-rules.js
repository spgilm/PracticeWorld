/** Staff language: rule lines shared by several states, region names and state names not yet split out.
 * Each state's own rows live in src/states/<code>-lang.js. Rows are "English|Español|Português|Kreyòl ayisyen". Machine-assisted; needs native-speaker review. */
(globalThis.staffLanguageRows ||= []).push(...String.raw`
In an emergency, call 911 first.|En una emergencia, llame primero al 911.|Em uma emergência, ligue primeiro para o 911.|Nan yon ijans, rele 911 an premye.
An incident report never replaces an abuse report.|Un informe de incidente nunca reemplaza un informe de abuso.|Um relatório de incidente nunca substitui uma denúncia de abuso.|Yon rapò ensidan pa janm ranplase yon rapò abi.
Tell your supervisor right away, so your agency can meet the deadline.|Avise a su supervisor de inmediato, para que su agencia pueda cumplir el plazo.|Avise o seu supervisor imediatamente, para que a sua agência possa cumprir o prazo.|Fè sipèvizè ou a konnen touswit, pou ajans ou a ka respekte limit tan an.
`.trim().split("\n"));
