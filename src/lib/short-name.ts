/**
 * What goes on a nameplate: the name a fan uses, not always the last word.
 *
 * The last word is right for most ("Mbappé"), but not for a surname with
 * particles (Van de Beek, De Jong, Mac Allister), a double surname (Smith
 * Rowe), a player known by a first name (Alisson, Amad), or a full legal name
 * (Diego Ribas da Cunha is Diego). The rules below cover the patterns; FAN
 * holds the ones no pattern can know. Every short name on the site comes from
 * here. The pool carries no aliases, so a new name needs a line in FAN only
 * when the rules get it wrong.
 */
const FAN: Record<string, string> = {
  // Known by the first name, or by a name that is not in the full one.
  'Adaílton Martins Bolzan': 'Adaílton', 'Adriano Correia Claro': 'Adriano', 'Alan Carvalho': 'Alan', 'Alessandro Rosa Vieira': 'Falcão',
  'Alex Rodrigo Dias da Costa': 'Alex', 'Alex de Souza': 'Alex', 'Alexis Ruano Delgado': 'Alexis', 'Alisson Becker': 'Alisson', 'Amad Diallo': 'Amad',
  'Abde Ezzalzouli': 'Abde', 'Abner Vinícius': 'Abner', 'André Trindade': 'André', 'Antony dos Santos': 'Antony', 'Arthur Melo': 'Arthur',
  'Bartolomeu Jacinto Quissanga': 'Bastos', 'Bismarck Barreto Faria': 'Bismarck', 'Bojan Krkić': 'Bojan', 'Brahim Díaz': 'Brahim', 'Breno Borges': 'Breno',
  'Camilo Sanvezzo': 'Camilo', 'Cássio Bramitos': 'Cássio', 'Cláudio Luiz Rodrigues Parise Leonel': 'Caçapa', 'Cristian Portugués': 'Portu', 'Cucho Hernández': 'Cucho',
  'Custódio Castro': 'Custódio', 'Denílson Pereira Neves': 'Denílson', 'Dimas Teixeira': 'Dimas', 'Djaniny Tavares': 'Djaniny', 'Domilson Cordeiro dos Santos': 'Dodô',
  'Dudu Cearense': 'Dudu', 'Éder Aleixo': 'Éder', 'Ederson Honorato Campos': 'Ederson', 'Emerson Palmieri': 'Emerson', 'Everton Sousa Soares': 'Everton',
  'Fabricio Agosto': 'Fabricio', 'Fernando Reges': 'Fernando', 'Finidi George': 'Finidi', 'Florentino Luís': 'Florentino', 'Gabriel Barbosa': 'Gabigol',
  'Gabriel Fernández Arena': 'Gabi', 'Gabriel Magalhães': 'Gabriel', 'Geovanni Deiberson Maurício': 'Geovanni', 'Gerson Santos Putin': 'Gerson', 'Hannibal Mejbri': 'Hannibal',
  'Hernani Azevedo Júnior': 'Hernani', 'Ilaix Moriba': 'Ilaix', 'Jajá Coelho': 'Jajá', 'James Rodríguez': 'James', 'Jardel Nivaldo Vieira': 'Jardel', 'Jeffrén Suárez': 'Jeffrén',
  'Jesé Rodríguez': 'Jesé', 'Jonathan Castro Otto': 'Jonny', 'Jorge Andújar Moreno': 'Coke', 'Jozabed Sánchez Ruiz': 'Jozabed', 'Juanfran Torres': 'Juanfran',
  'Juanma Delgado': 'Juanma', 'Juanmi Jiménez': 'Juanmi', 'Juninho Paulista': 'Juninho', 'Juninho Pernambucano': 'Juninho', 'Keita Balde': 'Keita', 'Kepa Arrizabalaga': 'Kepa',
  'Kerlon Moura Souza': 'Kerlon', 'Kléber Laube Pinheiro': 'Kléber', 'Luan Vieira': 'Luan', 'Luís Eduardo Schmidt': 'Edu', 'Luis Roberto Alves': 'Zague',
  'Luizinho Vieira': 'Luizinho', 'Maicon Pereira Roque': 'Maicon', 'Manuel de Brito Filho': 'Obina', 'Marcelinho Carioca': 'Marcelinho', 'Marcelinho Paraíba': 'Marcelinho',
  'Marcelo Antônio Guedes Filho': 'Marcelo', 'Marcelo Vieira': 'Marcelo', 'Mariano Díaz': 'Mariano', 'Marselino Ferdinan': 'Marselino', 'Memphis Depay': 'Memphis',
  'Miguel Alfonso Herrero': 'Míchel', 'Miguel Pérez Cuesta': 'Michu', 'Miguel Ángel Sánchez Muñoz': 'Míchel', 'Norberto Bercique Gomes Betuncal': 'Beto',
  'Patricio Gabarrón': 'Patric', 'Rafaelson Bezerra Fernandes': 'Rafaelson', 'Reinildo Mandava': 'Reinildo', 'Renato Dirnei Florêncio': 'Renato', 'Roberto Jiménez Gago': 'Roberto',
  'Roberto de Assis Moreira': 'Assis', 'Romário Ricardo da Silva': 'Romarinho', 'Ronielson da Silva Barbosa': 'Rony', 'Rubén Gracia': 'Cani', 'Sadiq Umar': 'Sadiq',
  'Samu Aghehowa': 'Samu', 'Sandro Raniere': 'Sandro', 'Saúl Ñíguez': 'Saúl', 'Sokratis Papastathopoulos': 'Sokratis', 'Son Heung-min': 'Son', 'Théo Hernandez': 'Théo',
  'Thiago Alcântara': 'Thiago', 'Ustaritz Aldekoaotalora': 'Ustaritz', 'Victor Vinícius Coelho dos Santos': 'Vitinho', 'Vinícius Júnior': 'Vini Jr',
  'Aílton José Almeida': 'Aílton', 'Carlos Gilberto Nascimento Silva': 'Gil', 'Evair Aparecido Paulino': 'Evair', 'Marcelino García Toral': 'Marcelino', 'Osmar Donizete Cândido': 'Donizete',
  'Réver Humberto Alves Araújo': 'Réver', 'Washington Stecanela Cerqueira': 'Washington', 'Wendell Nascimento Borges': 'Wendell', 'Wesley França': 'Wesley', 'Xavi Hernández': 'Xavi', 'Yeray Álvarez': 'Yeray', 'Zaidu Sanusi': 'Zaidu',
  // Two names, always said together.
  'Alex Sandro': 'Alex Sandro', 'Almoez Ali': 'Almoez Ali', 'Abedi Pele': 'Abedi Pele', 'Bruno Henrique': 'Bruno Henrique', 'Caio Henrique': 'Caio Henrique', 'Carlos Alberto': 'Carlos Alberto',
  'Carlos Augusto': 'Carlos Augusto', 'Carlos Eduardo Marques': 'Carlos Eduardo', 'Carlos Vinícius': 'Carlos Vinícius', 'Chido Obi': 'Chido Obi', 'Daniel Alves': 'Dani Alves', 'David Luiz': 'David Luiz', 'Dele Alli': 'Dele Alli',
  'Diego Carlos': 'Diego Carlos', 'Douglas Luiz': 'Douglas Luiz', 'Emerson Royal': 'Emerson Royal', 'Emre Can': 'Emre Can', 'Felipe Anderson': 'Felipe Anderson', 'Filipe Luís': 'Filipe Luís',
  'Gabriel Jesus': 'Gabriel Jesus', 'Gabriel Paulista': 'Gabriel Paulista', 'Gabriel Veiga Novas': 'Gabri Veiga', 'Igor Jesus': 'Igor Jesus', 'Igor Thiago': 'Igor Thiago', 'João Félix': 'João Félix',
  'João Mário': 'João Mário', 'João Paulo': 'João Paulo', 'João Paulo Dias Fernandes': 'João Paulo', 'João Pedro': 'João Pedro', 'João Pedro Galvao': 'João Pedro', 'João Ricardo': 'João Ricardo', 'João Victor Gomes da Silva': 'João Gomes',
  'Jorge Wagner': 'Jorge Wagner', 'José Mari': 'José Mari', 'Juan Jesus': 'Juan Jesus', 'Júlio César': 'Júlio César', 'Júlio Sérgio Bertagnoli': 'Júlio Sérgio', 'Kaio Jorge': 'Kaio Jorge',
  'Lucas Moura': 'Lucas Moura', 'Luis Alberto': 'Luis Alberto', 'Luís Alberto': 'Luís Alberto', 'Luis Enrique': 'Luis Enrique', 'Luís Fabiano': 'Luís Fabiano', 'Luis Henrique': 'Luis Henrique',
  'Luiz Adriano': 'Luiz Adriano', 'Luiz Felipe Ramos Marchi': 'Luiz Felipe', 'Luiz Gustavo': 'Luiz Gustavo', 'Luiz Henrique': 'Luiz Henrique', 'Manuel Pablo': 'Manuel Pablo', 'Marcos Alonso Mendoza': 'Marcos Alonso', 'Marcos Leonardo': 'Marcos Leonardo',
  'Marcos Paulo': 'Marcos Paulo', 'Mario Gaspar Pérez': 'Mario Gaspar', 'Matheus Jesus': 'Matheus Jesus', 'Papu Gómez': 'Papu Gómez', 'Paulo Sérgio': 'Paulo Sérgio', 'Pedro António Pereira Gonçalves': 'Pedro Gonçalves',
  'Pedro Neto': 'Pedro Neto', 'Renato Gaúcho': 'Renato Gaúcho', 'Roberto Carlos': 'Roberto Carlos', 'Rodrigo Caio': 'Rodrigo Caio', 'Rui Jorge': 'Rui Jorge', 'Sergi Roberto': 'Sergi Roberto', 'Vágner Love': 'Vágner Love',
  'Vitor Hugo Franchescoli de Souza': 'Vitor Hugo', 'Vitor Roque': 'Vitor Roque', 'Willian José': 'Willian José', 'Yu Hai': 'Yu Hai', 'Yuri Alberto': 'Yuri Alberto',
  // Surnames the rules cannot find.
  'Abdul Fatawu Issahak': 'Fatawu', 'Alejandro Berenguer Remiro': 'Berenguer', 'Alexandre Moreno Lopera': 'Moreno', 'Ander Barrenetxea Muguruza': 'Barrenetxea', 'Anis Hadj Moussa': 'Hadj Moussa',
  'Antonio Luna Rodríguez': 'Luna', 'Arnau Francisco Tenas Bazan': 'Tenas', 'Bruno Martins Indi': 'Martins Indi', 'Christopher Bonsu Baah': 'Bonsu Baah', 'Daniel González Güiza': 'Güiza',
  'David Møller Wolfe': 'Møller Wolfe', 'Emile Smith Rowe': 'Smith Rowe', 'Fernando Calero Villa': 'Calero', 'Francisco Portillo Soler': 'Portillo', 'Gonzalo Castro Irizábal': 'Castro',
  'Gonzalo Villar del Fraile': 'Villar', 'Ignacio Vidal Miralles': 'Vidal', 'Jacob Bruun Larsen': 'Bruun Larsen', 'Jan Vennegoor of Hesselink': 'Vennegoor of Hesselink', 'Javier García Portillo': 'Portillo',
  'Jørgen Strand Larsen': 'Strand Larsen', 'Jordi Roura Solà': 'Roura', 'José Canas Ruiz-Herrera': 'Canas', 'José de Jesús Corona': 'Corona', 'José Luis Morales Nogales': 'Morales', 'Pape Abou Cissé': 'Cissé', 'Karl Toko Ekambi': 'Toko Ekambi',
  'Luís Boa Morte': 'Boa Morte', 'Marc Guiu Paz': 'Guiu', 'Marc Roca Junqué': 'Roca', 'Mario Hermoso Canseco': 'Hermoso', 'Miguel Torres Gómez': 'Torres', 'Morten Gamst Pedersen': 'Gamst Pedersen',
  'Nuno Espírito Santo': 'Espírito Santo', 'Paulo Henrique Ganso': 'Ganso', 'Randal Kolo Muani': 'Kolo Muani', 'Rafael Santos Borré': 'Borré', 'Ramiro Funes Mori': 'Funes Mori', 'Rogelio Funes Mori': 'Funes Mori',
  'Ricardo Sá Pinto': 'Sá Pinto', 'Ricardo Vaz Tê': 'Vaz Tê', 'Roque Santa Cruz': 'Santa Cruz', 'Segundo Castillo De Barberan': 'Castillo', 'Sergio Canales Madrazo': 'Canales', 'Andreas Skov Olsen': 'Skov Olsen',
  'Tomás Pina Isla': 'Pina', 'Álvaro Mejía Pérez': 'Mejía', 'Antonio Floro Flores': 'Floro Flores', 'Antonio Latorre Grueso': 'Latorre', 'Antonio Mirante el flecheiro': 'Mirante',
  'Bruno Ecuele Manga': 'Ecuele Manga', 'Didier Ya Konan': 'Ya Konan', 'Diego Mariño Villar': 'Mariño', 'Éder Álvarez Balanta': 'Balanta', 'Egidio Arévalo Rios': 'Arévalo Rios', 'Fernando Pacheco Flores': 'Pacheco',
  'Florent Sinama Pongolle': 'Sinama Pongolle', 'Guillermo Barros Schelotto': 'Barros Schelotto', 'Isaac Kiese Thelin': 'Kiese Thelin', 'Iván Kaviedes Toaquiza': 'Kaviedes', 'Jean-Daniel Akpa Akpro': 'Akpa Akpro',
  'Jens Stryger Larsen': 'Stryger Larsen', 'Jorge Dely Valdés': 'Dely Valdés', 'Julio Dely Valdés': 'Dely Valdés', 'Mats Møller Dæhli': 'Møller Dæhli', 'Mikel Rico Moreno': 'Rico', 'Nicki Bille Nielsen': 'Bille Nielsen',
  'Paulo da Silva': 'da Silva', 'Quique Sánchez Flores': 'Sánchez Flores', 'Rafael Martín Vázquez': 'Martín Vázquez', 'Rubén Duarte Sánchez': 'Duarte', 'Sergio Escudero Palomo': 'Escudero', 'Theodor Gebre Selassie': 'Gebre Selassie',
  'William Thiego de Jesus': 'Thiego',
};

/** Words a surname starts with: they stay on it. */
const PARTICLE = new Set("van von der den de del della di da do dos das du la las los le el al ten ter te st st. santa san bin ben mac lo abu abdul abdel abd aït vanden zu 't".split(' '));
/** Given names that come in pairs in the Portuguese full names: João Paulo, Luiz Felipe, Marco Antônio. */
const PAIRED = new Set('joão josé luiz luís carlos paulo marcos marco antônio júlio'.split(' '));

export function shortName(name: string): string {
  const full = name.trim().replace(/\.$/, (m) => (/\bJr\.$/.test(name) ? m : ''));
  if (FAN[full]) return FAN[full];
  const w = full.split(/\s+/);
  if (w.length < 2) return full;
  const last = w[w.length - 1]!;

  // Lee Kang-in, Wu Lei: family name first, so both.
  if (w.length === 2 && (/^[A-Z][a-z]{1,4} [A-Z][a-z]+-[a-z]+$/.test(full) || CHINESE.has(w[0]!))) return full;
  // Alan Kelly Jr., Roque Júnior.
  if (/^(jr\.?|j[uú]nior)$/i.test(last) && w.length < 4) return w.slice(-2).join(' ');
  // Zé Roberto; and Thiago Silva, Diogo Costa, whose surname alone could be anyone.
  if (w.length === 2 && (w[0] === 'Zé' || /^(Silva|Costa|Santos)$/.test(last))) return full;
  // Spanish full names, father's surname then mother's: Pablo Hernández Domínguez.
  if (w.length >= 3 && /(ez|iz|^Garc[ií]a)$/.test(w[1]!)) return w[1]!;

  // Portuguese full names go by the first: Denílson de Oliveira, Igor Julio dos Santos de Paulo.
  const portuguese = w.length >= 4
    ? w.some((x, i) => i > 0 && (/^(da|do|dos|das)$/.test(x) || (x === 'de' && !PARTICLE.has(w[i - 1]!.toLowerCase()) && !/^(la|las|los)$/.test(w[i + 1]!))))
    : w.length === 3 && /^(de (Souza|Oliveira|Jesus|Almeida|Andrade|Lima)|da Silva)$/.test(`${w[1]} ${w[2]}`);
  if (portuguese) return PAIRED.has(w[0]!.toLowerCase()) && !PARTICLE.has(w[1]!) ? `${w[0]} ${w[1]}` : w[0]!;

  let from = w.length - 1;
  while (from > 1 && PARTICLE.has(w[from - 1]!.toLowerCase())) from--;
  return w.slice(from).join(' ');
}
/** Two-part Chinese names carry no hyphen to tell them by. */
const CHINESE = new Set('Wu Zheng Sun Fan Li Shao Hao Zhang Wang Zeng Gao Dong Jia An Ma'.split(' '));

/** The short name for a player on a plate. */
export const plateName = (_id: string, name: string): string => shortName(name);
