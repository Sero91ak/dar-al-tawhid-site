/* KIDS_LOCAL_GEOCODE_V1: offline city search for prayer times and Qibla.
   Replaces the former third-party geocoding request. A typed place name never leaves the device.
   Only the already-existing first-party prayer-time calculation receives rounded coordinates. */
(function(){
"use strict";
if(window.DARKidsLocalGeocode)return;
var HOST="geocoding-api.open-meteo.com";
/* name|country|CC|admin1|lat|lon|timezone|aliases */
var RAW=[
"Berlin|Deutschland|DE|Berlin|52.520|13.405|Europe/Berlin|",
"Hamburg|Deutschland|DE|Hamburg|53.551|9.994|Europe/Berlin|",
"München|Deutschland|DE|Bayern|48.137|11.575|Europe/Berlin|Muenchen Munich",
"Köln|Deutschland|DE|Nordrhein-Westfalen|50.938|6.960|Europe/Berlin|Koeln Cologne",
"Frankfurt am Main|Deutschland|DE|Hessen|50.110|8.682|Europe/Berlin|Frankfurt",
"Stuttgart|Deutschland|DE|Baden-Württemberg|48.776|9.183|Europe/Berlin|",
"Düsseldorf|Deutschland|DE|Nordrhein-Westfalen|51.228|6.773|Europe/Berlin|Duesseldorf",
"Leipzig|Deutschland|DE|Sachsen|51.340|12.375|Europe/Berlin|",
"Dortmund|Deutschland|DE|Nordrhein-Westfalen|51.514|7.468|Europe/Berlin|",
"Essen|Deutschland|DE|Nordrhein-Westfalen|51.456|7.012|Europe/Berlin|",
"Bremen|Deutschland|DE|Bremen|53.079|8.802|Europe/Berlin|",
"Dresden|Deutschland|DE|Sachsen|51.051|13.738|Europe/Berlin|",
"Hannover|Deutschland|DE|Niedersachsen|52.376|9.732|Europe/Berlin|Hanover",
"Nürnberg|Deutschland|DE|Bayern|49.452|11.077|Europe/Berlin|Nuernberg Nuremberg",
"Duisburg|Deutschland|DE|Nordrhein-Westfalen|51.435|6.763|Europe/Berlin|",
"Bochum|Deutschland|DE|Nordrhein-Westfalen|51.482|7.216|Europe/Berlin|",
"Wuppertal|Deutschland|DE|Nordrhein-Westfalen|51.256|7.150|Europe/Berlin|",
"Bielefeld|Deutschland|DE|Nordrhein-Westfalen|52.021|8.535|Europe/Berlin|",
"Bonn|Deutschland|DE|Nordrhein-Westfalen|50.737|7.098|Europe/Berlin|",
"Meckenheim|Deutschland|DE|Nordrhein-Westfalen|50.629|7.026|Europe/Berlin|",
"Rheinbach|Deutschland|DE|Nordrhein-Westfalen|50.625|6.949|Europe/Berlin|",
"Münster|Deutschland|DE|Nordrhein-Westfalen|51.962|7.626|Europe/Berlin|Muenster",
"Mannheim|Deutschland|DE|Baden-Württemberg|49.488|8.466|Europe/Berlin|",
"Karlsruhe|Deutschland|DE|Baden-Württemberg|49.007|8.404|Europe/Berlin|",
"Augsburg|Deutschland|DE|Bayern|48.371|10.898|Europe/Berlin|",
"Wiesbaden|Deutschland|DE|Hessen|50.083|8.240|Europe/Berlin|",
"Mönchengladbach|Deutschland|DE|Nordrhein-Westfalen|51.195|6.442|Europe/Berlin|Moenchengladbach",
"Gelsenkirchen|Deutschland|DE|Nordrhein-Westfalen|51.517|7.086|Europe/Berlin|",
"Aachen|Deutschland|DE|Nordrhein-Westfalen|50.776|6.084|Europe/Berlin|",
"Braunschweig|Deutschland|DE|Niedersachsen|52.269|10.521|Europe/Berlin|",
"Kiel|Deutschland|DE|Schleswig-Holstein|54.323|10.123|Europe/Berlin|",
"Chemnitz|Deutschland|DE|Sachsen|50.833|12.919|Europe/Berlin|",
"Halle (Saale)|Deutschland|DE|Sachsen-Anhalt|51.483|11.970|Europe/Berlin|Halle",
"Magdeburg|Deutschland|DE|Sachsen-Anhalt|52.121|11.628|Europe/Berlin|",
"Freiburg im Breisgau|Deutschland|DE|Baden-Württemberg|47.999|7.842|Europe/Berlin|Freiburg",
"Krefeld|Deutschland|DE|Nordrhein-Westfalen|51.339|6.585|Europe/Berlin|",
"Mainz|Deutschland|DE|Rheinland-Pfalz|50.000|8.271|Europe/Berlin|",
"Lübeck|Deutschland|DE|Schleswig-Holstein|53.866|10.684|Europe/Berlin|Luebeck",
"Erfurt|Deutschland|DE|Thüringen|50.978|11.029|Europe/Berlin|",
"Rostock|Deutschland|DE|Mecklenburg-Vorpommern|54.092|12.100|Europe/Berlin|",
"Kassel|Deutschland|DE|Hessen|51.312|9.480|Europe/Berlin|",
"Hagen|Deutschland|DE|Nordrhein-Westfalen|51.358|7.473|Europe/Berlin|",
"Saarbrücken|Deutschland|DE|Saarland|49.240|6.997|Europe/Berlin|Saarbruecken",
"Potsdam|Deutschland|DE|Brandenburg|52.399|13.066|Europe/Berlin|",
"Ludwigshafen am Rhein|Deutschland|DE|Rheinland-Pfalz|49.477|8.445|Europe/Berlin|Ludwigshafen",
"Oldenburg|Deutschland|DE|Niedersachsen|53.143|8.214|Europe/Berlin|",
"Osnabrück|Deutschland|DE|Niedersachsen|52.279|8.047|Europe/Berlin|Osnabrueck",
"Leverkusen|Deutschland|DE|Nordrhein-Westfalen|51.033|6.984|Europe/Berlin|",
"Heidelberg|Deutschland|DE|Baden-Württemberg|49.399|8.672|Europe/Berlin|",
"Darmstadt|Deutschland|DE|Hessen|49.873|8.651|Europe/Berlin|",
"Würzburg|Deutschland|DE|Bayern|49.791|9.953|Europe/Berlin|Wuerzburg",
"Regensburg|Deutschland|DE|Bayern|49.013|12.102|Europe/Berlin|",
"Ingolstadt|Deutschland|DE|Bayern|48.766|11.425|Europe/Berlin|",
"Ulm|Deutschland|DE|Baden-Württemberg|48.401|9.988|Europe/Berlin|",
"Offenbach am Main|Deutschland|DE|Hessen|50.095|8.766|Europe/Berlin|Offenbach",
"Pforzheim|Deutschland|DE|Baden-Württemberg|48.892|8.694|Europe/Berlin|",
"Göttingen|Deutschland|DE|Niedersachsen|51.534|9.936|Europe/Berlin|Goettingen",
"Bremerhaven|Deutschland|DE|Bremen|53.539|8.581|Europe/Berlin|",
"Trier|Deutschland|DE|Rheinland-Pfalz|49.757|6.642|Europe/Berlin|",
"Koblenz|Deutschland|DE|Rheinland-Pfalz|50.356|7.589|Europe/Berlin|",
"Siegen|Deutschland|DE|Nordrhein-Westfalen|50.875|8.024|Europe/Berlin|",
"Solingen|Deutschland|DE|Nordrhein-Westfalen|51.171|7.083|Europe/Berlin|",
"Heilbronn|Deutschland|DE|Baden-Württemberg|49.142|9.219|Europe/Berlin|",
"Konstanz|Deutschland|DE|Baden-Württemberg|47.660|9.175|Europe/Berlin|",
"Flensburg|Deutschland|DE|Schleswig-Holstein|54.783|9.437|Europe/Berlin|",
"Wien|Österreich|AT|Wien|48.208|16.373|Europe/Vienna|Vienna Oesterreich",
"Graz|Österreich|AT|Steiermark|47.071|15.439|Europe/Vienna|Oesterreich",
"Linz|Österreich|AT|Oberösterreich|48.306|14.286|Europe/Vienna|Oesterreich",
"Salzburg|Österreich|AT|Salzburg|47.801|13.045|Europe/Vienna|Oesterreich",
"Innsbruck|Österreich|AT|Tirol|47.263|11.394|Europe/Vienna|Oesterreich",
"Klagenfurt|Österreich|AT|Kärnten|46.623|14.309|Europe/Vienna|Oesterreich",
"Bregenz|Österreich|AT|Vorarlberg|47.503|9.747|Europe/Vienna|Oesterreich",
"Zürich|Schweiz|CH|Zürich|47.377|8.541|Europe/Zurich|Zuerich Zurich",
"Genf|Schweiz|CH|Genf|46.204|6.143|Europe/Zurich|Geneve Geneva",
"Basel|Schweiz|CH|Basel-Stadt|47.560|7.589|Europe/Zurich|",
"Bern|Schweiz|CH|Bern|46.948|7.447|Europe/Zurich|",
"Lausanne|Schweiz|CH|Waadt|46.520|6.633|Europe/Zurich|",
"Luzern|Schweiz|CH|Luzern|47.050|8.309|Europe/Zurich|Lucerne",
"St. Gallen|Schweiz|CH|St. Gallen|47.424|9.377|Europe/Zurich|Sankt Gallen",
"Amsterdam|Niederlande|NL|Nordholland|52.373|4.890|Europe/Amsterdam|",
"Rotterdam|Niederlande|NL|Südholland|51.924|4.478|Europe/Amsterdam|",
"Den Haag|Niederlande|NL|Südholland|52.079|4.313|Europe/Amsterdam|The Hague",
"Brüssel|Belgien|BE|Brüssel|50.850|4.352|Europe/Brussels|Bruessel Brussels",
"Antwerpen|Belgien|BE|Flandern|51.221|4.400|Europe/Brussels|Antwerp",
"Paris|Frankreich|FR|Île-de-France|48.857|2.352|Europe/Paris|",
"Marseille|Frankreich|FR|Provence-Alpes-Côte d'Azur|43.297|5.381|Europe/Paris|",
"Straßburg|Frankreich|FR|Grand Est|48.573|7.752|Europe/Paris|Strassburg Strasbourg",
"London|Vereinigtes Königreich|GB|England|51.507|-0.128|Europe/London|",
"Birmingham|Vereinigtes Königreich|GB|England|52.480|-1.903|Europe/London|",
"Manchester|Vereinigtes Königreich|GB|England|53.481|-2.243|Europe/London|",
"Dublin|Irland|IE|Leinster|53.350|-6.260|Europe/Dublin|",
"Kopenhagen|Dänemark|DK|Hovedstaden|55.676|12.568|Europe/Copenhagen|Copenhagen Daenemark",
"Stockholm|Schweden|SE|Stockholm|59.329|18.069|Europe/Stockholm|",
"Oslo|Norwegen|NO|Oslo|59.914|10.752|Europe/Oslo|",
"Helsinki|Finnland|FI|Uusimaa|60.170|24.938|Europe/Helsinki|",
"Madrid|Spanien|ES|Madrid|40.417|-3.704|Europe/Madrid|",
"Barcelona|Spanien|ES|Katalonien|41.389|2.159|Europe/Madrid|",
"Rom|Italien|IT|Latium|41.903|12.496|Europe/Rome|Roma Rome",
"Mailand|Italien|IT|Lombardei|45.464|9.190|Europe/Rome|Milano Milan",
"Athen|Griechenland|GR|Attika|37.984|23.728|Europe/Athens|Athens",
"Warschau|Polen|PL|Masowien|52.230|21.012|Europe/Warsaw|Warszawa Warsaw",
"Prag|Tschechien|CZ|Prag|50.075|14.438|Europe/Prague|Praha Prague",
"Budapest|Ungarn|HU|Budapest|47.498|19.040|Europe/Budapest|",
"Sarajevo|Bosnien und Herzegowina|BA|Föderation Bosnien und Herzegowina|43.857|18.413|Europe/Sarajevo|",
"Belgrad|Serbien|RS|Belgrad|44.787|20.457|Europe/Belgrade|Beograd Belgrade",
"Zagreb|Kroatien|HR|Zagreb|45.815|15.982|Europe/Zagreb|",
"Skopje|Nordmazedonien|MK|Skopje|41.998|21.432|Europe/Skopje|Skopje",
"Pristina|Kosovo|XK|Pristina|42.667|21.166|Europe/Belgrade|Prishtina",
"Tirana|Albanien|AL|Tirana|41.327|19.819|Europe/Tirane|",
"Sofia|Bulgarien|BG|Sofia|42.698|23.322|Europe/Sofia|",
"Bukarest|Rumänien|RO|Bukarest|44.427|26.103|Europe/Bucharest|Bucharest Bucuresti",
"Moskau|Russland|RU|Moskau|55.756|37.617|Europe/Moscow|Moscow Moskva",
"Kiew|Ukraine|UA|Kiew|50.450|30.523|Europe/Kyiv|Kyiv Kiev",
"Istanbul|Türkei|TR|Istanbul|41.008|28.978|Europe/Istanbul|Tuerkei",
"Ankara|Türkei|TR|Ankara|39.933|32.860|Europe/Istanbul|Tuerkei",
"Izmir|Türkei|TR|Izmir|38.423|27.143|Europe/Istanbul|İzmir Tuerkei",
"Bursa|Türkei|TR|Bursa|40.183|29.067|Europe/Istanbul|Tuerkei",
"Antalya|Türkei|TR|Antalya|36.897|30.713|Europe/Istanbul|Tuerkei",
"Konya|Türkei|TR|Konya|37.872|32.484|Europe/Istanbul|Tuerkei",
"Adana|Türkei|TR|Adana|37.000|35.321|Europe/Istanbul|Tuerkei",
"Gaziantep|Türkei|TR|Gaziantep|37.066|37.383|Europe/Istanbul|Tuerkei",
"Trabzon|Türkei|TR|Trabzon|41.002|39.718|Europe/Istanbul|Tuerkei",
"Kayseri|Türkei|TR|Kayseri|38.734|35.468|Europe/Istanbul|Tuerkei",
"Mekka|Saudi-Arabien|SA|Mekka|21.389|39.858|Asia/Riyadh|Makkah Mecca Mekke",
"Medina|Saudi-Arabien|SA|Medina|24.470|39.612|Asia/Riyadh|Madinah Al Madinah",
"Riad|Saudi-Arabien|SA|Riad|24.713|46.675|Asia/Riyadh|Riyadh",
"Dschidda|Saudi-Arabien|SA|Mekka|21.543|39.173|Asia/Riyadh|Jeddah Jidda",
"Jerusalem|Palästina|PS|Jerusalem|31.768|35.214|Asia/Jerusalem|Al-Quds",
"Amman|Jordanien|JO|Amman|31.953|35.910|Asia/Amman|",
"Beirut|Libanon|LB|Beirut|33.894|35.502|Asia/Beirut|",
"Damaskus|Syrien|SY|Damaskus|33.514|36.277|Asia/Damascus|Damascus",
"Bagdad|Irak|IQ|Bagdad|33.315|44.366|Asia/Baghdad|Baghdad",
"Teheran|Iran|IR|Teheran|35.689|51.389|Asia/Tehran|Tehran",
"Kuwait-Stadt|Kuwait|KW|Al Asimah|29.376|47.977|Asia/Kuwait|Kuwait",
"Doha|Katar|QA|Doha|25.286|51.533|Asia/Qatar|Qatar",
"Dubai|Vereinigte Arabische Emirate|AE|Dubai|25.205|55.271|Asia/Dubai|",
"Abu Dhabi|Vereinigte Arabische Emirate|AE|Abu Dhabi|24.454|54.377|Asia/Dubai|",
"Maskat|Oman|OM|Maskat|23.588|58.383|Asia/Muscat|Muscat",
"Sanaa|Jemen|YE|Sanaa|15.369|44.191|Asia/Aden|",
"Kairo|Ägypten|EG|Kairo|30.044|31.236|Africa/Cairo|Cairo Aegypten",
"Alexandria|Ägypten|EG|Alexandria|31.200|29.919|Africa/Cairo|Aegypten",
"Tripolis|Libyen|LY|Tripolis|32.887|13.191|Africa/Tripoli|Tripoli",
"Tunis|Tunesien|TN|Tunis|36.819|10.166|Africa/Tunis|",
"Algier|Algerien|DZ|Algier|36.753|3.059|Africa/Algiers|Algiers",
"Rabat|Marokko|MA|Rabat-Salé-Kénitra|34.021|-6.841|Africa/Casablanca|",
"Casablanca|Marokko|MA|Casablanca-Settat|33.573|-7.589|Africa/Casablanca|",
"Marrakesch|Marokko|MA|Marrakesch-Safi|31.629|-7.981|Africa/Casablanca|Marrakech",
"Khartum|Sudan|SD|Khartum|15.501|32.560|Africa/Khartoum|Khartoum",
"Dakar|Senegal|SN|Dakar|14.716|-17.467|Africa/Dakar|",
"Lagos|Nigeria|NG|Lagos|6.524|3.379|Africa/Lagos|",
"Nairobi|Kenia|KE|Nairobi|-1.286|36.817|Africa/Nairobi|Kenya",
"Johannesburg|Südafrika|ZA|Gauteng|-26.204|28.047|Africa/Johannesburg|Suedafrika",
"Kapstadt|Südafrika|ZA|Westkap|-33.925|18.424|Africa/Johannesburg|Cape Town Suedafrika",
"Islamabad|Pakistan|PK|Islamabad|33.684|73.048|Asia/Karachi|",
"Karatschi|Pakistan|PK|Sindh|24.861|67.010|Asia/Karachi|Karachi",
"Lahore|Pakistan|PK|Punjab|31.558|74.351|Asia/Karachi|",
"Kabul|Afghanistan|AF|Kabul|34.528|69.172|Asia/Kabul|",
"Delhi|Indien|IN|Delhi|28.614|77.209|Asia/Kolkata|New Delhi Neu-Delhi",
"Mumbai|Indien|IN|Maharashtra|19.076|72.878|Asia/Kolkata|Bombay",
"Dhaka|Bangladesch|BD|Dhaka|23.811|90.413|Asia/Dhaka|",
"Jakarta|Indonesien|ID|Jakarta|-6.209|106.846|Asia/Jakarta|",
"Kuala Lumpur|Malaysia|MY|Kuala Lumpur|3.139|101.687|Asia/Kuala_Lumpur|",
"Singapur|Singapur|SG|Singapur|1.352|103.820|Asia/Singapore|Singapore",
"Baku|Aserbaidschan|AZ|Baku|40.409|49.867|Asia/Baku|",
"Taschkent|Usbekistan|UZ|Taschkent|41.299|69.240|Asia/Tashkent|Tashkent",
"Almaty|Kasachstan|KZ|Almaty|43.238|76.945|Asia/Almaty|",
"Peking|China|CN|Peking|39.904|116.407|Asia/Shanghai|Beijing",
"Tokio|Japan|JP|Tokio|35.690|139.692|Asia/Tokyo|Tokyo",
"Sydney|Australien|AU|New South Wales|-33.869|151.209|Australia/Sydney|",
"Melbourne|Australien|AU|Victoria|-37.814|144.963|Australia/Melbourne|",
"New York|Vereinigte Staaten|US|New York|40.713|-74.006|America/New_York|USA",
"Washington, D.C.|Vereinigte Staaten|US|District of Columbia|38.907|-77.037|America/New_York|Washington USA",
"Chicago|Vereinigte Staaten|US|Illinois|41.878|-87.630|America/Chicago|USA",
"Houston|Vereinigte Staaten|US|Texas|29.760|-95.370|America/Chicago|USA",
"Los Angeles|Vereinigte Staaten|US|Kalifornien|34.052|-118.244|America/Los_Angeles|USA",
"Toronto|Kanada|CA|Ontario|43.653|-79.383|America/Toronto|Canada",
"Montreal|Kanada|CA|Québec|45.502|-73.567|America/Toronto|Canada",
"Mexiko-Stadt|Mexiko|MX|Mexiko-Stadt|19.433|-99.133|America/Mexico_City|Mexico City",
"São Paulo|Brasilien|BR|São Paulo|-23.551|-46.633|America/Sao_Paulo|Sao Paulo",
"Buenos Aires|Argentinien|AR|Buenos Aires|-34.604|-58.382|America/Argentina/Buenos_Aires|"
];
function norm(s){return String(s||"").toLowerCase().replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u").replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim()}
var CITIES=RAW.map(function(row,i){var p=row.split("|");return{id:i+1,name:p[0],country:p[1],country_code:p[2],admin1:p[3],latitude:Number(p[4]),longitude:Number(p[5]),timezone:p[6],key:norm(p[0]+" "+(p[7]||"")),nameKey:norm(p[0])}});
function search(query,count){
  var q=norm(query);if(q.length<2)return[];
  var hits=CITIES.filter(function(c){return c.key.indexOf(q)>=0}).map(function(c){
    var rank=c.nameKey===q?0:c.nameKey.indexOf(q)===0?1:c.key.split(" ").some(function(w){return w.indexOf(q)===0})?2:3;
    return{rank:rank,city:c}});
  hits.sort(function(a,b){return a.rank-b.rank||a.city.id-b.city.id});
  return hits.slice(0,count||8).map(function(h){var c=h.city;return{id:c.id,name:c.name,country:c.country,country_code:c.country_code,admin1:c.admin1,latitude:c.latitude,longitude:c.longitude,timezone:c.timezone}});
}
/* Offline nearest-city hint, NOT a municipal boundary lookup. Never transmit GPS. */
function nearest(lat,lon,maxKm){
 lat=Number(lat);lon=Number(lon);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
 var rad=Math.PI/180,best=null,km=Infinity;
 for(var c of CITIES){
  var h=Math.sin((c.latitude-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(c.latitude*rad)*Math.sin((c.longitude-lon)*rad/2)**2;
  var d=6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));
  if(d<km){km=d;best=c}
 }
 if(!best||km>Math.min(15,Math.max(0,Number(maxKm)||8)))return null;
 return {name:best.name,country:best.country,distanceKm:km,approximate:true};
}
function gpsName(lat,lon){
 var c=nearest(lat,lon,8);
 return c?"Nähe "+c.name:"Ort bestätigen";
}
function isPlaceholder(name){return /^(dein|mein)( aktueller)? standort$|^standort$|^ort bestätigen$/i.test(String(name||"").trim())}
function normalizePlace(p){
 if(!p||!isPlaceholder(p.name))return p;
 return Object.assign({},p,{name:gpsName(p.lat,p.lon),locationSource:"gps",cityApproximate:true});
}
window.DARKidsLocalGeocode=Object.freeze({search:search,nearest:nearest,gpsName:gpsName,normalizePlace:normalizePlace,count:CITIES.length});
var nativeFetch=window.fetch;
if(typeof nativeFetch==="function"){
  window.fetch=function(input,init){
    var raw=typeof input==="string"?input:input&&input.url||"";
    var url=null;try{url=new URL(raw,location.href)}catch(e){}
    if(url&&url.hostname===HOST){
      var results=search(url.searchParams.get("name")||"",Number(url.searchParams.get("count"))||8);
      var body=JSON.stringify(results.length?{results:results}:{});
      return Promise.resolve(new Response(body,{status:200,headers:{"Content-Type":"application/json"}}));
    }
    return nativeFetch.apply(this,arguments);
  };
}
})();
