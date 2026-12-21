// The format is explained in domino-regions-rules.js. Every level has exactly one solution.
// Add new levels at the end.
export default [
  { tier: "Easy", board: ["ac",".c",".b"], rules: {"a":"1","b":"4","c":"5"},
    dominoes: ["04","15"] }, // dead ends 0
  { tier: "Easy", board: ["c..","c..","abb","..d"], rules: {"a":"4","b":"6","c":"2","d":"0"},
    dominoes: ["04","11","24"] }, // dead ends 0
  { tier: "Easy", board: ["c...","bba.","..aa"], rules: {"a":"=","b":"=","c":"0"},
    dominoes: ["05","44","45"] }, // dead ends 0
  { tier: "Easy", board: ["...d","cb.a",".bba","...e"], rules: {"a":"=","b":"=","c":"6","d":"0"},
    dominoes: ["02","23","33","36"] }, // dead ends 0
  { tier: "Easy", board: [".ce","db.","abb","..b"], rules: {"a":"1","b":"9","c":"5","d":"<5"},
    dominoes: ["00","16","25","33"] }, // dead ends 0
  { tier: "Easy", board: ["aabb","a.cc","..c."], rules: {"b":"4","c":">10"},
    pairs: [[2,0,"down",7]], dominoes: ["05","11","12","26"] }, // dead ends 2
  { tier: "Easy", board: ["..de",".cd.","ba..",".aa."], rules: {"a":"11","c":"1","d":"!","e":">1"},
    dominoes: ["15","22","35","44"] }, // dead ends 2
  { tier: "Easy", board: [".d.cf","baac.","bae.."], rules: {"a":"=","b":"=","c":"=","d":"0","e":"6","f":"2"},
    dominoes: ["05","22","25","33","56"] }, // dead ends 1
  { tier: "Easy", board: [".ebbb","deaf.","...f.","...c."], rules: {"b":"=","d":"<2","e":"<7","f":"6"},
    pairs: [[2,0,"down",5]], dominoes: ["05","13","14","33","44"] }, // dead ends 3
  { tier: "Easy", board: ["abb","a.d","ecc","ef."], rules: {"a":"7","b":"6","c":"<14","d":"6","e":"<14","f":"0"},
    dominoes: ["06","15","26","56","66"] }, // dead ends 5
  { tier: "Medium", board: ["...bd",".fcbd","eacc."], rules: {"a":"3","b":"6","c":"5","e":"4","f":"0"},
    pairs: [[3,1,"down",6]], dominoes: ["02","03","12","34","46"] }, // dead ends 5
  { tier: "Medium", board: ["e...","a..c","ab.c",".bbc","...d"], rules: {"a":"=","b":"14","c":">12"},
    dominoes: ["02","05","25","55","66"] }, // dead ends 6
  { tier: "Medium", board: ["bbb.","fc..",".aaa","..d.","edd."], rules: {"a":"<11","b":"=","d":"5"},
    pairs: [[2,2,"down",3],[0,1,"across",5]], dominoes: ["00","01","02","04","22","35"] }, // dead ends 8
  { tier: "Medium", board: ["d..","cce",".ce","afe","b.."], rules: {"a":">3","b":">0","c":"5","d":"<6","e":"<8","f":"1"},
    dominoes: ["00","11","15","16","36"] }, // dead ends 9
  { tier: "Medium", board: [".f..",".a..","aacd","eegg","be.."], rules: {"a":"=","b":">4","c":"<1","e":"10"},
    pairs: [[0,4,"across",11],[3,2,"down",9]], dominoes: ["03","06","33","36","46","55"] }, // dead ends 9
  { tier: "Medium", board: ["..hbbd","..ef.d","aaac.g"], rules: {"a":"=","b":">5","d":"6","f":"<5","g":">4","h":"<2"},
    dominoes: ["05","11","36","44","55","56"] }, // dead ends 11
  { tier: "Medium", board: ["...f..","eegfcc","ibbadd",".h...."], rules: {"a":">2","b":"=","c":"!","e":"9","f":">1","g":"2","i":"<5"},
    pairs: [[3,1,"across",7],[5,1,"down",5]], dominoes: ["11","16","22","26","33","36","46"] }, // dead ends 12
  { tier: "Medium", board: ["cad.","aadf",".bef",".be."], rules: {"a":"=","b":"6","c":">4","d":"<4","e":"=","f":"!"},
    dominoes: ["11","12","15","25","33","34"] }, // dead ends 13
  { tier: "Medium", board: ["..ihbc","ea.hb.",".addb.","...fg."], rules: {"a":"4","c":"0","d":"=","e":"<3","f":">2","h":"5"},
    pairs: [[4,2,"down",4],[3,2,"across",6]], dominoes: ["00","05","13","14","24","25","34"] }, // dead ends 14
  { tier: "Medium", board: ["d...","b...","bgh.","cee.","caaf"], rules: {"a":"7","d":"3","e":"=","f":">1","g":"<4","h":"6"},
    pairs: [[0,3,"across",2],[1,2,"down",3]], dominoes: ["03","06","13","16","23","24"] }, // dead ends 16
  { tier: "Hard", board: [".f..","bbah","eba.","eccg","..dd"], rules: {"a":"4","b":">5","c":"!","d":"=","e":"=","f":"0","g":"1","h":"2"},
    dominoes: ["02","04","05","11","13","33","44"] }, // dead ends 16
  { tier: "Hard", board: ["a....","afdee","..d..","..bb.",".bbc."], rules: {"b":">13","d":"=","e":"<7","f":"<4"},
    pairs: [[2,2,"down",4],[2,4,"across",6]], dominoes: ["11","13","22","25","34","55"] }, // dead ends 17
  { tier: "Hard", board: ["bbd..","cc...","ci...","heaag","fe..."], rules: {"a":"=","c":"11","d":"4","e":">2","g":">1","h":"<2","i":"3"},
    dominoes: ["00","06","22","23","33","34","44"] }, // dead ends 26
  { tier: "Hard", board: ["..b.","e.h.","d.af","dgaf","..cc"], rules: {"a":"9","c":"!","d":"<9","e":"<6","f":"6","g":">2"},
    pairs: [[2,3,"down",7],[0,1,"down",10]], dominoes: ["14","15","24","33","46","55"] }, // dead ends 23
  { tier: "Hard", board: [".dbee","gbb..","caa..","c.fh.","c...."], rules: {"a":"=","b":"8","c":"6","d":"2","e":"=","g":"<6","h":">0"},
    dominoes: ["00","01","22","33","34","36","55"] }, // dead ends 22
  { tier: "Hard", board: ["ddaa..","..ea..","..ea..","..bbcc"], rules: {"a":"14","c":"!","e":"="},
    pairs: [[3,3,"across",5],[1,0,"across",8]], dominoes: ["00","02","04","16","22","26"] }, // dead ends 25
  { tier: "Hard", board: ["..bb.","fffc.","...ee","..dda","..gda"], rules: {"a":"<7","b":"=","e":"7","f":">12"},
    pairs: [[3,0,"down",7],[2,4,"across",4],[3,4,"across",5]], dominoes: ["02","14","24","33","35","36","66"] }, // dead ends 28
  { tier: "Hard", board: ["..baa",".cbaa","ccdd.","e...."], rules: {"a":">12","b":"=","c":"7","d":">8","e":"<3"},
    dominoes: ["02","13","24","33","34","36"] }, // dead ends 38
  { tier: "Hard", board: [".af..",".acc.","g..b.","gbbbe","...dd"], rules: {"b":"!","c":"8","d":">1","e":"<6"},
    pairs: [[2,0,"down",6],[3,3,"across",5],[0,3,"across",5]], dominoes: ["05","11","16","22","35","44","56"] }, // dead ends 36
  { tier: "Hard", board: [".fhhdb",".aaddd","eccg.."], rules: {"c":"!","d":"14","e":">3","f":"<4","g":"1","h":"4"},
    pairs: [[3,0,"down",5],[4,0,"across",4],[2,1,"down",2]], dominoes: ["01","12","23","26","33","34","45"] }, // dead ends 35
];
