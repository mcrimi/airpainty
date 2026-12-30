/* French and Spanish. The app is written in English; wherever a text comes out it is looked up here by its English words. A text that is not
   found stays English. {name} stands for a value. In the French ones a plain space before ! ? : is enough, it becomes the narrow one that does not break. */
(function (root) {
  const LANGS = { en: 'English', fr: 'Français', es: 'Español' }, KEY = 'air-paint.lang', html = document.documentElement;
  const WORDS = new Map(Object.entries({
    /* ---------- the start page ---------- */
    'Air paint': ['Air paint', 'Air paint'],
    'Language': ['Langue', 'Idioma'],
    'Hold up your hand': ['Lève la main', 'Levanta la mano'],
    'Pinch to paint': ['Fais la pince pour peindre', 'Junta dos dedos para pintar'],
    'Paint yourself': ['Peins-toi', 'Píntate'],
    'Start': ['Commencer', 'Empezar'],
    'One moment': ['Un instant', 'Un momento'],
    'Paint with a mouse or touch': ['Peindre à la souris ou au doigt', 'Pintar con el mouse o con el dedo'],
    'Start turns on the camera. The camera picture stays on this device.': ['Le bouton Commencer allume la caméra. Son image reste sur cet appareil.', 'El botón Empezar enciende la cámara. Su imagen se queda en este dispositivo.'],
    'A picture is being painted by a hand in the air': ['Une main dans les airs peint un dessin', 'Una mano en el aire pinta un dibujo'],
    'Picture to color. Drag to paint.': ['Dessin à colorier. Fais glisser pour peindre.', 'Dibujo para colorear. Arrastra para pintar.'],
    'Coloring page. Drag to paint.': ['Page à colorier. Fais glisser pour peindre.', 'Hoja para colorear. Arrastra para pintar.'],
    'Picture to color: {name}. Drag to paint.': ['Dessin à colorier : {name}. Fais glisser pour peindre.', 'Dibujo para colorear: {name}. Arrastra para pintar.'],

    /* ---------- the buttons ---------- */
    'Tools': ['Outils', 'Herramientas'], 'Colors': ['Couleurs', 'Colores'], 'Brushes': ['Pinceaux', 'Pinceles'],
    'Paint': ['Peindre', 'Pintar'], 'Fill': ['Remplir', 'Rellenar'], 'Stickers': ['Autocollants', 'Stickers'], 'Eraser': ['Gomme', 'Borrar'], 'Undo': ['Annuler', 'Deshacer'],
    'Pictures': ['Dessins', 'Dibujos'], 'Dress up': ['Costumes', 'Disfraces'], 'Photo': ['Photo', 'Foto'],
    'Record a video': ['Filmer une vidéo', 'Grabar un video'], 'Stop recording': ['Arrêter de filmer', 'Dejar de grabar'], 'For grown-ups': ['Pour les grands', 'Para los grandes'],
    'Brush': ['Pinceau', 'Pincel'], 'Crayon': ['Craie grasse', 'Crayón'], 'Watery': ['Aquarelle', 'Acuarela'], 'Spray': ['Spray', 'Aerosol'], 'Hearts': ['Cœurs', 'Corazones'], 'Stars': ['Étoiles', 'Estrellas'],
    'Thin brush': ['Pinceau fin', 'Pincel fino'], 'Middle brush': ['Pinceau moyen', 'Pincel mediano'], 'Thick brush': ['Gros pinceau', 'Pincel grueso'],
    'Red': ['Rouge', 'Rojo'], 'Orange': ['Orange', 'Naranja'], 'Yellow': ['Jaune', 'Amarillo'], 'Green': ['Vert', 'Verde'], 'Light blue': ['Bleu clair', 'Celeste'], 'Blue': ['Bleu', 'Azul'],
    'Purple': ['Violet', 'Morado'], 'Pink': ['Rose', 'Rosa'], 'Skin': ['Peau', 'Piel'], 'Brown': ['Marron', 'Marrón'], 'Black': ['Noir', 'Negro'], 'Rainbow': ['Arc-en-ciel', 'Arcoíris'],
    'Close': ['Fermer', 'Cerrar'], 'Back': ['Précédent', 'Anterior'], 'More': ['Suivant', 'Siguiente'], 'Save': ['Enregistrer', 'Guardar'], 'Again': ['Refaire', 'Otra vez'], 'OK': ['OK', 'OK'],

    /* ---------- the shelves ---------- */
    'Clean this page': ['Nettoyer cette page', 'Limpiar esta hoja'],
    'A clean page. Undo brings your painting back.': ['Une page toute propre. Annuler fait revenir ta peinture.', 'Una hoja limpia. Con Deshacer vuelve tu pintura.'],
    'Everything has a color already.': ['Tout a déjà une couleur.', 'Todo ya tiene color.'],
    'Masks': ['Masques', 'Máscaras'], 'Toys': ['Jouets', 'Juguetes'], 'No mask': ['Sans masque', 'Sin máscara'],
    'My name in 3D': ['Mon prénom en 3D', 'Mi nombre en 3D'], 'Wash off my paint': ['Laver ma peinture', 'Lavarme la pintura'],
    'You stand in this one': ['Tu es dans ce dessin', 'En este dibujo estás tú'],
    'Spell your name': ['Écris ton prénom', 'Escribe tu nombre'], 'Your name': ['Ton prénom', 'Tu nombre'], 'Rub out': ['Effacer', 'Borrar'],
    'K-pop': ['K-pop', 'K-pop'], 'Anime': ['Manga', 'Anime'], 'Fairy tale': ['Contes', 'Cuentos'], 'Animals': ['Animaux', 'Animales'], 'Sea': ['Mer', 'Mar'], 'Garden': ['Jardin', 'Jardín'], 'Space': ['Espace', 'Espacio'],
    'Yummy': ['Miam miam', 'Ñam ñam'], 'Things that go': ['Véhicules', 'Vehículos'], 'Patterns': ['Motifs', 'Mosaicos'], 'Silly': ['Rigolo', 'Locuras'], 'My name': ['Mon prénom', 'Mi nombre'],
    'Dreamland': ['Pays des rêves', 'País de sueños'], 'Big and tiny': ['Grand et petit', 'Grande y chiquito'], 'Wonder machines': ['Machines magiques', 'Máquinas mágicas'],

    /* ---------- for grown-ups ---------- */
    'How it works': ['Comment ça marche', 'Cómo funciona'], 'Color the rest': ['Colorier le reste', 'Colorear el resto'], 'Inside the lines': ['Sans dépasser', 'Sin salirse'], 'On': ['Activé', 'Activado'], 'Off': ['Désactivé', 'Desactivado'],
    'Draw me': ['Me dessiner', 'Dibujarme'], 'You are a drawing': ['Tu es un dessin', 'Eres un dibujo'], 'You are a photo': ['Tu es une photo', 'Eres una foto'], 'Show me': ['Me montrer', 'Mostrarme'], 'Behind the page': ['Derrière la page', 'Detrás de la hoja'],
    'Pinch': ['La pince', 'Dos dedos'], 'Close two fingers to paint': ['Ferme deux doigts pour peindre', 'Júntalos para pintar'], 'One finger': ['Un doigt', 'Un dedo'], 'Paint as you point': ['Montre du doigt pour peindre', 'Señala para pintar'],
    'Stop camera': ['Éteindre la caméra', 'Apagar la cámara'], 'Start camera': ['Allumer la caméra', 'Encender la cámara'], 'My videos': ['Mes vidéos', 'Mis videos'], 'Camera': ['Caméra', 'Cámara'], 'Camera {n}': ['Caméra {n}', 'Cámara {n}'],
    'Pinch thumb and finger to paint': ['Fais la pince avec le pouce et l’index pour peindre', 'Junta el pulgar y el índice para pintar'],
    'Point with one finger to paint, open your hand to stop': ['Montre avec un doigt pour peindre, ouvre la main pour arrêter', 'Señala con un dedo para pintar y abre la mano para parar'],
    'Close two fingers, and you paint': ['Fais la pince avec deux doigts et tu peins', 'Junta dos dedos y ya estás pintando'],
    'Keep them closed and move': ['Garde les doigts fermés et bouge', 'No los separes y mueve la mano'],
    'Pinch a color to take it': ['Fais la pince sur une couleur pour la prendre', 'Junta los dedos sobre un color para usarlo'],

    /* ---------- painters, clearing up, and how large the child is ---------- */
    'Who is painting?': ['Qui va peindre ?', '¿Quién va a pintar?'], 'Painter': ['Artiste', 'Artista'], 'Painter {n}': ['Artiste {n}', 'Artista {n}'], 'New painter': ['Nouvel artiste', 'Agregar artista'], 'Choose a picture for this painter': ['Choisis une image pour cet artiste', 'Elige una imagen para este artista'],
    'Clear everything': ['Tout effacer', 'Borrar todo'], 'Clear this painter': ['Effacer cet artiste', 'Borrar este artista'],
    'This deletes all pictures, videos and settings of {name}.': ['Tous les dessins, les vidéos et les réglages de l’artiste {name} seront effacés.', 'Se borrarán todos los dibujos, videos y ajustes de {name}.'],
    'This deletes all pictures, videos and settings of this painter.': ['Tous les dessins, les vidéos et les réglages de cet artiste seront effacés.', 'Se borrarán todos los dibujos, videos y ajustes de este artista.'],
    'This deletes everything Air paint keeps in this browser: all painters, pictures, videos and settings.': ['Tout ce qu’Air paint garde dans ce navigateur sera effacé : les artistes, les dessins, les vidéos et les réglages.', 'Se borrará todo lo que Air paint guarda en este navegador: artistas, dibujos, videos y ajustes.'],
    'Yes, delete': ['Oui, effacer', 'Sí, borrar'], 'Keep it': ['Non, garder', 'No, conservar'], 'Everything is cleared': ['Tout est effacé', 'Ya está todo borrado'],
    'Everything stays in this browser on this device. Nothing is sent anywhere.': ['Tout reste dans ce navigateur, sur cet appareil. Rien n’est envoyé ailleurs.', 'Todo se queda en este navegador, en este dispositivo. No se envía nada a ningún lado.'],
    'Only a video you send to Claude yourself leaves it.': ['Seule une vidéo que tu envoies toi-même à Claude en sort.', 'Solo sale de aquí un video que tú le envíes a Claude.'],
    'Videos you sent to Claude are deleted there too.': ['Les vidéos envoyées à Claude seront effacées là-bas aussi.', 'Los videos que le enviaste a Claude también se borrarán allí.'],
    'Videos you sent to Claude stay there. They can not be deleted from here.': ['Les vidéos envoyées à Claude restent là-bas. On ne peut pas les effacer d’ici.', 'Los videos que le enviaste a Claude se quedan allí. No se pueden borrar desde aquí.'],
    'Only the videos you sent to Claude could not be deleted. They are still in My videos.': ['Seules les vidéos envoyées à Claude n’ont pas pu être effacées. Elles sont encore dans « Mes vidéos ».', 'Solo no se pudieron borrar los videos que le enviaste a Claude. Siguen en “Mis videos”.'],
    'The recording ends here. The video is kept.': ['L’enregistrement s’arrête ici. La vidéo est gardée.', 'La grabación termina aquí. El video queda guardado.'],
    'Bigger me': ['Moi en plus grand', 'Agrandarme'], 'Smaller me': ['Moi en plus petit', 'Achicarme'], 'Make me bigger': ['M’agrandir', 'Agrandarme'], 'Make me smaller': ['Me rapetisser', 'Achicarme'], 'My size': ['Ma taille', 'Mi tamaño'],

    /* ---------- hints ---------- */
    'Allow the camera to see yourself here': ['Autorise la caméra pour te voir ici', 'Permite usar la cámara para verte aquí'],
    'Getting ready to see you': ['Tout se prépare pour te voir', 'Preparando todo para verte'], 'Almost ready': ['Presque prêt', 'Ya casi está'],
    'Step in front of the camera': ['Mets-toi devant la caméra', 'Ponte frente a la cámara'], 'Take a step back': ['Recule d’un pas', 'Da un paso hacia atrás'],
    'Open your fingers, then pinch': ['Ouvre les doigts, puis fais la pince', 'Abre los dedos y vuelve a juntarlos'],
    'Pinch and paint yourself': ['Fais la pince et peins-toi', 'Junta dos dedos y píntate'], 'Point and paint yourself': ['Montre avec un doigt et peins-toi', 'Señala con un dedo y píntate'],
    'Pinch and move to paint': ['Fais la pince et bouge pour peindre', 'Junta dos dedos y mueve la mano para pintar'], 'Point and move to paint': ['Montre avec un doigt et bouge pour peindre', 'Señala con un dedo y muévelo para pintar'],
    'Pinch a color': ['Fais la pince sur une couleur', 'Junta los dedos sobre un color'], 'Paint yourself too': ['Peins-toi aussi', 'Píntate tú también'], 'Now paint what is around you': ['Maintenant, peins ce qui t’entoure', 'Ahora pinta lo que te rodea'],
    'Pinch, then let go to stick it': ['Fais la pince, puis lâche pour le coller', 'Junta dos dedos y sepáralos para pegarlo'], 'Point where it should go': ['Montre où le coller', 'Señala dónde pegarlo'], 'Point to paint': ['Montre avec un doigt pour peindre', 'Señala con un dedo para pintar'],
    'Drag to paint': ['Fais glisser pour peindre', 'Arrastra para pintar'], 'Put it where you like': ['Mets-le où tu veux', 'Ponlo donde quieras'],

    /* ---------- the wait and the camera ---------- */
    'Getting ready': ['Préparation', 'Preparando'], 'The first time takes a little longer.': ['La première fois, c’est un peu plus long.', 'La primera vez tarda un poquito más.'], 'Paint while it loads': ['Peindre en attendant', 'Pintar mientras carga'],
    'Allow the camera, so you can be in the picture': ['Autorise la caméra pour entrer dans le dessin', 'Permite usar la cámara para entrar en el dibujo'],
    'The internet is slow. Still loading': ['Internet est lent. Ça charge encore', 'Internet está lento. Sigue cargando'], 'Getting your picture ready': ['Ton dessin se prépare', 'Preparando tu dibujo'], 'Here you are': ['Te voilà !', '¡Aquí estás!'],
    'You can paint, but the picture of you did not load. Reload the page to try again.': ['Tu peux peindre, mais ton image ne s’est pas chargée. Recharge la page pour réessayer.', 'Puedes pintar, pero tu imagen no se cargó. Vuelve a cargar la página para intentarlo otra vez.'],
    'Hand tracking stopped. Reload the page to start it again.': ['L’appli ne voit plus tes mains. Recharge la page pour recommencer.', 'La app ya no ve tus manos. Vuelve a cargar la página para empezar otra vez.'],
    'The camera was disconnected. You can paint with a mouse or touch.': ['La caméra est débranchée. Tu peux peindre à la souris ou au doigt.', 'La cámara se desconectó. Puedes pintar con el mouse o con el dedo.'],
    'The camera is blocked here. Allow it for this page, or open the page in Chrome or Safari. Painting with a mouse or touch works too.': ['La caméra est bloquée ici. Autorise-la pour cette page, ou ouvre la page dans Chrome ou Safari. Tu peux aussi peindre à la souris ou au doigt.', 'La cámara está bloqueada aquí. Permite usarla en esta página, o abre la página en Chrome o Safari. También puedes pintar con el mouse o con el dedo.'],
    'No camera found. You can paint with a mouse or touch.': ['Aucune caméra trouvée. Tu peux peindre à la souris ou au doigt.', 'No se encontró ninguna cámara. Puedes pintar con el mouse o con el dedo.'],
    'Another app is using the camera. Close it, then choose More and Start camera.': ['Une autre application utilise la caméra. Ferme-la, puis ouvre le menu « Pour les grands » et choisis « Allumer la caméra ».', 'Otra aplicación está usando la cámara. Ciérrala, abre el menú “Para los grandes” y elige “Encender la cámara”.'],
    'Hand tracking did not load. Check the connection, then choose More and Start camera.': ['Ce qui voit tes mains ne s’est pas chargé. Vérifie la connexion, puis ouvre le menu « Pour les grands » et choisis « Allumer la caméra ».', 'No se cargó lo que ve tus manos. Revisa la conexión, abre el menú “Para los grandes” y elige “Encender la cámara”.'],

    /* ---------- photo and video ---------- */
    'Your picture': ['Ton dessin', 'Tu dibujo'], 'Your picture is saved': ['Ton dessin est enregistré', 'Tu dibujo está guardado'],
    'Press and hold the picture, or right-click it, to save it': ['Pour enregistrer l’image, appuie longtemps dessus ou fais un clic droit', 'Para guardar la imagen, mantenla presionada o haz clic derecho'],
    'The picture could not be saved. Try again.': ['Le dessin n’a pas pu être enregistré. Réessaie.', 'No se pudo guardar el dibujo. Inténtalo otra vez.'], 'The photo did not work. Try again.': ['La photo n’a pas marché. Réessaie.', 'La foto no salió. Inténtalo otra vez.'],
    'Your video': ['Ta vidéo', 'Tu video'], 'Note': ['Remarque', 'Nota'], 'What went wrong, or what to look at (optional)': ['Ce qui n’a pas marché, ou ce qu’il faut regarder (facultatif)', 'Qué salió mal o qué hay que mirar (opcional)'],
    'That is as much as one video can hold.': ['La vidéo est pleine, elle s’arrête ici.', 'El video está lleno, no cabe más.'], 'Three minutes is the most one video can hold.': ['Une vidéo dure trois minutes au maximum.', 'Un video dura tres minutos como máximo.'],
    'The browser stopped recording here.': ['Le navigateur a arrêté de filmer ici.', 'El navegador dejó de grabar aquí.'], 'This browser can not record here. Try the latest Chrome or Safari.': ['Ce navigateur ne peut pas filmer ici. Essaie avec la dernière version de Chrome ou de Safari.', 'Este navegador no puede grabar aquí. Prueba con la última versión de Chrome o Safari.'],
    'Nothing was recorded. Try again.': ['Rien n’a été filmé. Réessaie.', 'No se grabó nada. Inténtalo otra vez.'], 'No videos yet. The red button records one.': ['Pas encore de vidéo. Le bouton rouge sert à filmer.', 'Todavía no hay videos. Con el botón rojo grabas uno.'],
    'There is no room left. Delete an older video first.': ['Il n’y a plus de place. Efface d’abord une ancienne vidéo.', 'Ya no hay espacio. Borra primero un video anterior.'], 'This video is too long to send. Download it instead.': ['Cette vidéo est trop longue à envoyer. Télécharge-la plutôt.', 'Este video es demasiado largo para enviarlo. Mejor descárgalo.'],
    'Too many at once. Wait a moment and try again.': ['Il y en a trop à la fois. Attends un peu et réessaie.', 'Son demasiados a la vez. Espera un momento e inténtalo otra vez.'], 'Reload the page and sign in again to send it.': ['Recharge la page et reconnecte-toi pour l’envoyer.', 'Vuelve a cargar la página e inicia sesión otra vez para enviarlo.'],
    'That did not work. Try again.': ['Ça n’a pas marché. Réessaie.', 'No funcionó. Inténtalo otra vez.'], 'This video could not be opened.': ['Cette vidéo n’a pas pu s’ouvrir.', 'No se pudo abrir este video.'],
    'Sent. Claude can open it when you ask in the chat.': ['C’est envoyé. Claude peut l’ouvrir si tu le demandes dans la discussion.', 'Enviado. Claude puede abrirlo si se lo pides en el chat.'], 'Sent. Now tell Claude in the chat that a video is ready.': ['C’est envoyé. Maintenant, dis à Claude dans la discussion qu’une vidéo est prête.', 'Enviado. Ahora dile a Claude en el chat que hay un video listo.'],
    'It stays in this browser until you delete it or send it.': ['Elle reste dans ce navigateur jusqu’à ce que tu l’effaces ou l’envoies.', 'Se queda en este navegador hasta que lo borres o lo envíes.'],
    'Send to Claude': ['Envoyer à Claude', 'Enviar a Claude'], 'Sending': ['Envoi en cours', 'Enviando'], 'Download': ['Télécharger', 'Descargar'], 'Preparing the file': ['Préparation du fichier', 'Preparando el archivo'], 'Downloaded.': ['C’est téléchargé.', 'Descargado.'],
    'Saving is not available in this view.': ['Impossible d’enregistrer dans cette vue.', 'En esta vista no se puede guardar.'], 'Older': ['Précédente', 'Anterior'], 'Newer': ['Suivante', 'Siguiente'], 'Delete': ['Effacer', 'Borrar'], 'Delete for good?': ['Effacer pour toujours ?', '¿Borrar para siempre?'], 'Deleting': ['Ça s’efface', 'Borrando'],

    /* ---------- words drawn inside pictures ---------- */
    'Hello': ['Coucou', 'Hola'], 'Me': ['Moi', 'Yo'], 'Hooray': ['Hourra', 'Hurra'], 'Live tonight': ['Ce soir en concert', 'Hoy en vivo'], '{name} live': ['{name} en concert', '{name} en vivo'], 'We are stars': ['On est des stars', 'Somos estrellas'], 'Team {name}': ['Équipe {name}', 'Equipo {name}'], 'Best fan': ['Super fan', 'Súper fan'], 'Yum': ['Miam', 'Ñam'],

    /* ---------- pictures: dreamland ---------- */
    'Whale library': ['La baleine aux livres', 'Ballena biblioteca'], 'Counting sheep': ['Compter les moutons', 'Contando ovejas'], 'In the snow globe': ['Dans la boule à neige', 'En la bola de nieve'], 'Upside down town': ['La ville à l’envers', 'Ciudad al revés'],
    'Blanket land': ['Pays de la couette', 'País de las mantas'], 'River from a book': ['La rivière du livre', 'El río del libro'], 'Umbrella garden': ['Jardin des parapluies', 'Jardín de paraguas'], 'Cuckoo for a day': ['Coucou d’un jour', 'Cucú por un día'],

    /* ---------- pictures: big and tiny ---------- */
    'Good morning, town': ['Bonjour, la ville', 'Buenos días, ciudad'], 'Harbour bath': ['Un bain dans le port', 'Baño en el puerto'], 'The mouse house': ['Maison des souris', 'Casa de ratoncitos'], 'Hat for a giant': ['Un bonnet de géant', 'Gorro de gigante'],
    'Matchbox bed': ['La boîte à dodo', 'Cajita para dormir'], 'Picnic with the ants': ['Pique-nique de fourmis', 'Picnic con hormigas'], 'The third egg': ['Le troisième œuf', 'El tercer huevo'], 'Crayon town': ['La ville des crayons', 'Ciudad de crayones'],

    /* ---------- pictures: wonder machines ---------- */
    'I am the cuckoo': ['Je suis le coucou', 'Soy el cucú'], 'Houses on holiday': ['Maisons en vacances', 'Casas viajeras'], 'Toy grabber': ['La pince à peluches', 'Máquina de peluches'], 'Turn on the night': ['J’allume la nuit', 'Enciendo la noche'],
    'Scribbles come alive': ['Gribouillis vivants', 'Garabatos vivos'], 'Cloud factory': ['L’usine à nuages', 'Fábrica de nubes'], 'Popcorn volcano': ['Volcan de pop-corn', 'Volcán de palomitas'], 'Armchair through time': ['Le fauteuil du temps', 'El sillón del tiempo'],

    /* ---------- pictures: music ---------- */
    'World tour': ['Tournée mondiale', 'Gira mundial'], 'Neon night': ['Nuit néon', 'Noche de neón'], 'Candy video': ['Clip tout sucré', 'Un video muy dulce'], 'Center stage': ['Sur scène', 'En el escenario'], 'Band bus': ['Le bus du groupe', 'El bus de la banda'], 'My biggest fan': ['Mon plus grand fan', 'Mi mayor fan'],
    'Street wings': ['Des ailes au mur', 'Alas en la pared'], 'Big duet': ['Le grand duo', 'El gran dúo'], 'Dancing tape': ['Cassettes en fête', 'Casetes bailarines'], 'Pet band drummer': ['Orchestre d’animaux', 'La banda animal'], 'Fan dance': ['Danse des éventails', 'Baile de abanicos'], 'Outfit designer': ['Atelier de mode', 'Taller de moda'],
    'My album cover': ['Mon premier album', 'Mi primer disco'], 'Star dressing room': ['Loge de star', 'Camerino de estrella'], 'Dance class': ['Cours de danse', 'Clase de baile'], 'Moon swing video': ['Balançoire de lune', 'Columpio de luna'], 'Radio hour': ['À la radio', 'La hora de la radio'],
    'The band': ['Le groupe', 'La banda'], 'Fan kit': ['Kit de fan', 'Kit de fan'], 'Street dance': ['Danse de rue', 'Baile callejero'],
    /* stickers */
    'Microphone': ['Micro', 'Micrófono'], 'Headphones': ['Casque', 'Auriculares'], 'Heart hands': ['Mains en cœur', 'Manos de corazón'], 'Star glasses': ['Lunettes étoiles', 'Lentes de estrella'], 'Light stick': ['Bâton lumineux', 'Varita de luz'], 'Music notes': ['Notes de musique', 'Notas musicales'], 'Cassette': ['Cassette', 'Casete'],
    'Bow': ['Nœud', 'Moño'], 'Sneaker': ['Basket', 'Zapato deportivo'], 'Crown': ['Couronne', 'Corona'], 'Guitar': ['Guitare', 'Guitarra'], 'Drum': ['Tambour', 'Tambor'], 'Disco ball': ['Boule à facettes', 'Bola de discoteca'], 'Love bubble': ['Bulle d’amour', 'Mensaje de amor'],

    /* ---------- pictures: anime ---------- */
    'Comet squad': ['L’équipe comète', 'El equipo cometa'], 'Robot pilot': ['Pilote de robot', 'Piloto de robot'], 'Lantern night': ['Nuit des lanternes', 'Noche de faroles'], 'Comet kid': ['Super Comète', 'Súper Cometa'], 'Star witch': ['Sorcière des étoiles', 'Brujita estelar'], 'Robot friend': ['Mon ami robot', 'Mi amigo robot'],
    'Lantern fox': ['Renard aux lanternes', 'Zorro de los faroles'], 'Flower girl': ['La fille aux fleurs', 'La niña de las flores'], 'Cat for a hat': ['Un chat pour chapeau', 'Un gato de sombrero'], 'Cloud cat family': ['Petits chats nuages', 'Gatitos de nube'], 'Ribbon twirl': ['Danse du ruban', 'Baile con cinta'], 'Half for you': ['La moitié pour toi', 'La mitad para ti'],
    'Cherry hill': ['Cerisiers en fleurs', 'Cerezos en flor'], 'Rain at the tram stop': ['Le tram sous la pluie', 'Lluvia en la parada'], 'Washing day': ['Jour de lessive', 'Día de lavar ropa'], 'Noodle bar': ['Bar à nouilles', 'Bar de fideos'],
    /* stickers */
    'Paper fan': ['Éventail en papier', 'Abanico de papel'], 'Rice ball': ['Boule de riz', 'Bola de arroz'], 'Lucky cat': ['Chat porte-bonheur', 'Gato de la suerte'], 'Blossom': ['Fleur de cerisier', 'Flor de cerezo'], 'Paper lantern': ['Lanterne en papier', 'Farolito de papel'], 'Goldfish': ['Poisson rouge', 'Pez dorado'], 'Umbrella': ['Parapluie', 'Paraguas'],
    'Magic wand': ['Baguette magique', 'Varita mágica'], 'Sparkle': ['Étincelle', 'Destello'], 'Little ghost': ['Petit fantôme', 'Fantasmita'], 'Carp flag': ['Carpe volante', 'Pez de viento'], 'Lunch box': ['Boîte à bento', 'Lonchera'],

    /* ---------- pictures: fairy tale ---------- */
    'My throne': ['Mon trône', 'Mi trono'], 'Under the sea': ['Au fond de la mer', 'En el fondo del mar'], 'Dragon ride': ['À dos de dragon', 'Paseo en dragón'], 'Cloud castle': ['Château des nuages', 'Castillo de nubes'], 'Pearl in the shell': ['Perle des mers', 'Perla del mar'], 'Dragon umbrella': ['Parapluie de dragon', 'Paraguas de dragón'],
    'Moon unicorn': ['Licorne de lune', 'Unicornio lunar'], 'Dragon tower': ['La tour du dragon', 'La torre del dragón'], 'Mushroom village': ['Village champignon', 'Pueblo de hongos'], 'Pear coach': ['Carrosse en poire', 'Carroza de pera'], 'Flying books': ['Livres volants', 'Libros voladores'], 'Sleepy dragon': ['Dragon endormi', 'Dragón dormilón'],
    'Wizard owl': ['Hibou magicien', 'Búho mago'], 'Dress of patterns': ['Robe à motifs', 'Vestido estampado'], 'Snail knight': ['Chevalier escargot', 'Caballero caracol'], 'Unicorn in bloom': ['Licorne en fleurs', 'Unicornio en flor'],
    /* stickers */
    'Castle tower': ['Tour du château', 'Torre del castillo'], 'Dragon baby': ['Bébé dragon', 'Dragoncito'], 'Unicorn': ['Licorne', 'Unicornio'], 'Frog with crown': ['Grenouille royale', 'Rana con corona'], 'Key': ['Clé', 'Llave'], 'Treasure chest': ['Coffre au trésor', 'Cofre del tesoro'], 'Potion bottle': ['Potion magique', 'Poción mágica'],
    'Shield': ['Bouclier', 'Escudo'], 'Slipper': ['Soulier de bal', 'Zapatito de fiesta'], 'Fairy door': ['Porte des fées', 'Puerta de hadas'],

    /* ---------- pictures: animals ---------- */
    'Cat and wool': ['Le chat et la laine', 'El gato y la lana'], 'Puppy house': ['La niche du chiot', 'La casa del perrito'], 'Party elephant': ['Éléphant en fête', 'Elefante de fiesta'], 'Fox nest': ['Le nid du renard', 'El nido del zorro'], 'Panda lunch': ['Le repas du panda', 'Almuerzo de panda'], 'Horse ride': ['Balade à cheval', 'Paseo a caballo'],
    'One long scarf': ['L’écharpe géante', 'Bufanda larguísima'], 'Between the ears': ['Entre les oreilles', 'Entre las orejas'], 'Cosy den': ['Tanière douillette', 'Cueva calentita'], 'Farm fence': ['À la ferme', 'En la granja'], 'Jungle friends': ['Amis de la jungle', 'Amigos de la selva'],
    /* stickers */
    'Cat': ['Chat', 'Gato'], 'Dog': ['Chien', 'Perro'], 'Bunny': ['Lapin', 'Conejito'], 'Bear': ['Ours', 'Oso'], 'Fox': ['Renard', 'Zorro'], 'Panda': ['Panda', 'Panda'], 'Owl': ['Hibou', 'Búho'], 'Penguin': ['Pingouin', 'Pingüino'], 'Frog': ['Grenouille', 'Rana'], 'Hedgehog': ['Hérisson', 'Erizo'], 'Lion': ['Lion', 'León'], 'Elephant': ['Éléphant', 'Elefante'],
    'Paw print': ['Patte', 'Huellita'], 'Bird': ['Oiseau', 'Pajarito'],

    /* ---------- pictures: sea ---------- */
    'Turtle ride': ['À dos de tortue', 'Paseo en tortuga'], 'Whale village': ['Village baleine', 'Aldea en la ballena'], 'Shell throne': ['Trône coquillage', 'Trono de sirena'], 'Jellyfish swing': ['Balançoire méduse', 'Columpio de medusa'], 'Little submarine': ['Petit sous-marin', 'Pequeño submarino'], 'Octopus hug': ['Câlin de pieuvre', 'Abrazo de pulpo'], 'Sailing with a whale': ['Balade avec la baleine', 'Paseo con la ballena'],
    /* stickers */
    'Fish': ['Poisson', 'Pez'], 'Whale': ['Baleine', 'Ballena'], 'Octopus': ['Pieuvre', 'Pulpo'], 'Crab': ['Crabe', 'Cangrejo'], 'Starfish': ['Étoile de mer', 'Estrella de mar'], 'Shell': ['Coquillage', 'Ostra'], 'Seahorse': ['Hippocampe', 'Caballito de mar'], 'Turtle': ['Tortue', 'Tortuga'], 'Jellyfish': ['Méduse', 'Medusa'], 'Sail boat': ['Voilier', 'Velero'],

    /* ---------- pictures: garden ---------- */
    'Flower bed': ['Parmi les fleurs', 'Entre las flores'], 'I am a flower': ['Je suis une fleur', 'Soy una flor'], 'Treehouse': ['Cabane dans l’arbre', 'Casa del árbol'], 'I am a butterfly': ['Je suis un papillon', 'Soy una mariposa'], 'Mouse bouquet': ['Bouquet de la souris', 'Ramo del ratoncito'], 'Honeycomb window': ['Fenêtre de miel', 'Ventana de miel'], 'Garden snail': ['Escargot du jardin', 'Caracol del jardín'],
    /* stickers */
    'Rose': ['Rose', 'Rosa'], 'Tulip': ['Tulipe', 'Tulipán'], 'Sunflower': ['Tournesol', 'Girasol'], 'Butterfly': ['Papillon', 'Mariposa'], 'Ladybird': ['Coccinelle', 'Mariquita'], 'Bee': ['Abeille', 'Abeja'], 'Mushroom': ['Champignon', 'Hongo'], 'Leaf': ['Feuille', 'Hoja'], 'Snail': ['Escargot', 'Caracol'], 'Watering can': ['Arrosoir', 'Regadera'],

    /* ---------- pictures: space ---------- */
    'Rocket window': ['Hublot de la fusée', 'Ventana del cohete'], 'Tea on the moon': ['Un thé sur la Lune', 'Té en la luna'], 'Among the planets': ['Parmi les planètes', 'Entre los planetas'], 'Astronaut cat': ['Chat astronaute', 'Gato astronauta'], 'Patchwork rocket': ['Fusée en patchwork', 'Cohete de retazos'], 'Planet friends': ['Planètes amies', 'Planetas amigos'], 'Alien picnic': ['Pique-nique martien', 'Picnic marciano'],
    /* stickers */
    'Rocket': ['Fusée', 'Cohete'], 'Ringed planet': ['Planète à anneaux', 'Planeta con anillos'], 'Sleepy moon': ['Lune endormie', 'Luna dormilona'], 'Happy star': ['Étoile joyeuse', 'Estrella feliz'], 'Alien': ['Extraterrestre', 'Extraterrestre'], 'Flying saucer': ['Soucoupe volante', 'Platillo volador'], 'Comet': ['Comète', 'Cometa'], 'Space helmet': ['Casque spatial', 'Casco espacial'],
    'Telescope': ['Télescope', 'Telescopio'], 'Satellite': ['Satellite', 'Satélite'],

    /* ---------- pictures: yummy ---------- */
    'My ice cream van': ['Mon camion de glaces', 'Mi camión de helados'], 'Tea cup bath': ['Bain dans une tasse', 'En mi taza de té'], 'Veggie disco': ['Disco des légumes', 'Disco de verduras'], 'Giant sundae': ['Glace géante', 'Helado gigante'], 'Birthday tower': ['Tour d’anniversaire', 'Torre de cumpleaños'], 'Happy fruit basket': ['Fruits joyeux', 'Frutas felices'],
    /* stickers */
    'Ice cream': ['Glace', 'Helado'], 'Cupcake': ['Cupcake', 'Pastelito'], 'Donut': ['Donut', 'Dona'], 'Strawberry': ['Fraise', 'Fresa'], 'Watermelon': ['Pastèque', 'Sandía'], 'Cherries': ['Cerises', 'Cerezas'], 'Pizza slice': ['Part de pizza', 'Trozo de pizza'], 'Lollipop': ['Sucette', 'Paleta dulce'], 'Avocado': ['Avocat', 'Aguacate'], 'Milk carton': ['Brique de lait', 'Cartón de leche'],

    /* ---------- pictures: things that go ---------- */
    'Up in a balloon': ['En montgolfière', 'Paseo en globo'], 'Holiday drive': ['Départ en vacances', 'Viaje de vacaciones'], 'Flying bicycle': ['Vélo volant', 'Bicicleta voladora'], 'Big digger': ['Grosse pelleteuse', 'Gran excavadora'], 'Animal train': ['Le train des animaux', 'Tren de animales'], 'Camper by the lake': ['Camping au bord du lac', 'Acampar junto al lago'],
    /* stickers */
    'Little car': ['Petite voiture', 'Autito'], 'Little plane': ['Petit avion', 'Avioncito'], 'Hot air balloon': ['Montgolfière', 'Globo aerostático'], 'Little train': ['Petit train', 'Trencito'], 'Bicycle': ['Vélo', 'Bicicleta'], 'Happy bus': ['Bus joyeux', 'Bus feliz'], 'Little digger': ['Petite pelleteuse', 'Excavadorita'],

    /* ---------- pictures: patterns ---------- */
    'Quiet flower': ['Fleur tranquille', 'Flor tranquila'], 'Grandma\'s quilt': ['Patchwork de mamie', 'Colcha de la abuela'], 'Sun and moon window': ['Vitrail soleil et lune', 'Vitral de sol y luna'], 'Waves and hills': ['Vagues et collines', 'Olas y colinas'], 'Patchwork heart': ['Cœur en patchwork', 'Corazón de retazos'], 'Peacock fan': ['L’éventail du paon', 'Abanico de pavo real'],

    /* ---------- pictures: silly ---------- */
    'I am a burger': ['Je suis un hamburger', 'Soy una hamburguesa'], 'Bath in space': ['Un bain dans l’espace', 'Baño en el espacio'], 'Dino selfie': ['Selfie avec les dinos', 'Selfie con dinos'], 'Monster party': ['La fête des monstres', 'Fiesta de monstruos'], 'Mix up monster': ['Monstre pêle-mêle', 'Monstruo revuelto'], 'Cow on wheels': ['Vache à roulettes', 'Vaca sobre ruedas'],
    /* stickers */
    'Moustache': ['Moustache', 'Bigote'], 'Funny glasses': ['Lunettes rigolotes', 'Lentes divertidos'], 'Party hat': ['Chapeau de fête', 'Gorro de fiesta'], 'Little monster': ['Petit monstre', 'Monstruito'], 'Banana legs': ['Banane à pattes', 'Banana con patas'], 'Sleepy sock': ['Chaussette dodo', 'Calcetín dormilón'], 'Happy tooth': ['Dent joyeuse', 'Diente feliz'],

    /* ---------- pictures: my name ---------- */
    'Name in lights': ['Mon nom en lumière', 'Mi nombre en luces'], 'My planet': ['Ma planète', 'Mi planeta'], 'Her first concert': ['Mon premier concert', 'Mi primer concierto'], 'Power up': ['Superpouvoirs', 'Superpoderes'], 'Royal portrait': ['Portrait royal', 'Retrato real'], 'Space trip': ['Voyage dans l’espace', 'Viaje al espacio'], 'Flying sofa': ['Canapé volant', 'Sofá volador'],
    'Birthday cake': ['Gâteau d’anniversaire', 'Pastel de cumpleaños'], 'Stars over the roof': ['Étoiles sur le toit', 'Noche en el tejado'], 'Name on stage': ['Mon nom sur scène', 'Mi nombre en escena'], 'Name party': ['La fête de mon nom', 'Fiesta de mi nombre'],
    /* stickers */
    'Name ribbon': ['Ruban à prénom', 'Cinta con nombre'], 'Rosette': ['Cocarde', 'Escarapela'], 'Speech bubble': ['Bulle de BD', 'Globo de diálogo'], 'Heart label': ['Étiquette cœur', 'Etiqueta corazón'], 'Star badge': ['Badge étoile', 'Insignia estrella'], 'Star ticket': ['Ticket étoile', 'Boleto estrella'],

    /* ---------- masks and toys ---------- */
    'Dragon': ['Dragon', 'Dragón'], 'Robot': ['Robot', 'Robot'], 'Pop star': ['Pop star', 'Estrella pop'], 'Googly': ['Yeux rigolos', 'Ojos locos'], 'Shark': ['Requin', 'Tiburón'], 'Octopus hat': ['Chapeau pieuvre', 'Gorro de pulpo'], 'Royal': ['Roi ou reine', 'Rey o reina'],
    'Star': ['Étoile', 'Estrella'], 'Balloon': ['Ballon', 'Globo'], 'Duck': ['Canard', 'Patito'], 'Planet': ['Planète', 'Planeta'], 'Saucer': ['Soucoupe', 'Platillo volador'], 'Balloon pup': ['Chien en ballon', 'Perrito de globos'], 'Dino': ['Dino', 'Dino'],
  }));
  const AT = { fr: 0, es: 1 }, fine = s => s.replace(/ ([!?;»])/g, '\u202f$1').replace(/ :/g, '\u00a0:').replace(/« /g, '«\u202f');
  const asked = () => { for (const l of root.navigator?.languages || []) { const k = String(l).slice(0, 2).toLowerCase(); if (LANGS[k]) return k; } return 'en'; };
  let lang = 'en'; try { lang = (localStorage.getItem(KEY) || '').replace(/"/g, ''); } catch {} if (!LANGS[lang]) lang = asked();
  const lost = new Set(), heard = [];                               // lost: texts that were asked for and are not here
  const word = text => { const w = WORDS.get(text); if (!w) { if (text) lost.add(text); return text; } const s = w[AT[lang]]; return s === undefined ? text : lang === 'fr' ? fine(s) : s; };
  const t = (text, vars) => { const s = word(String(text ?? '')); return vars ? s.replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all) : s; };
  /* An element keeps its English words in data-w (data-w-aria-label and so on for attributes), so that it can change its language where it stands. */
  const ATTRS = ['aria-label', 'placeholder', 'alt', 'title'], VARS = new WeakMap(), mark = a => a ? 'data-w-' + a : 'data-w';
  const show = (el, a) => { const s = t(el.getAttribute(mark(a)), VARS.get(el)?.[a || '']); if (a) { if (el.getAttribute(a) !== s) el.setAttribute(a, s); } else if (el.textContent !== s) el.textContent = s; };
  function put(el, text, vars, attr) { el.setAttribute(mark(attr), text); if (vars || VARS.has(el)) VARS.set(el, { ...VARS.get(el), [attr || '']: vars }); show(el, attr); return el; }
  /* English words that stand in the page are found and marked, except where translate="no" says that they are somebody's own. */
  function page(from) {
    const own = el => el.closest('script,style,textarea,[translate=no]'), list = [], walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT); while (walk.nextNode()) list.push(walk.currentNode);
    for (const n of list) { const key = n.nodeValue.trim().replace(/\s+/g, ' '), up = n.parentElement; if (!WORDS.has(key) || !up || up.hasAttribute('data-w') || own(up)) continue; if (up.childNodes.length === 1) put(up, key); else { const s = document.createElement('span'); n.replaceWith(s); put(s, key); } }
    for (const a of ATTRS) for (const el of from.querySelectorAll(`[${a}]`)) if (!el.hasAttribute(mark(a)) && WORDS.has(el.getAttribute(a)) && !el.closest('[translate=no]')) put(el, el.getAttribute(a), null, a);
  }
  function dress() { html.lang = lang; for (const a of ['', ...ATTRS]) for (const el of document.querySelectorAll(`[${mark(a)}]`)) show(el, a); for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang); }
  function set(l) { if (!LANGS[l]) return; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} if (l === lang) return dress(); lang = l; dress(); for (const f of heard) f(l); }
  /* Three small buttons with the languages in their own names. */
  function choice() {
    const d = document.createElement('div'); d.className = 'langs'; d.setAttribute('role', 'group'); d.setAttribute('translate', 'no'); put(d, 'Language', null, 'aria-label');
    for (const l in LANGS) { const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.lang = l; b.dataset.lang = l; b.dataset.own = 1; b.textContent = LANGS[l]; b.setAttribute('aria-pressed', l === lang); d.append(b); } return d;
  }
  addEventListener('click', e => { const b = e.target.closest?.('[data-lang]'); if (b) set(b.dataset.lang); });
  root.AirWords = { LANGS, get lang() { return lang; }, set, t, put, page, choice, on: f => heard.push(f), has: s => WORDS.has(s), lost, all: WORDS };
  /* The page itself is translated as soon as all of it is here. Until then other languages show nothing (.wording), so that English never flashes up. */
  html.lang = lang; const turn = () => { page(document.body); const l = document.getElementById('langs'); if (l && !l.firstChild) l.append(choice()); html.classList.remove('wording'); };
  if (document.readyState === 'loading') { if (lang !== 'en') html.classList.add('wording'); document.addEventListener('readystatechange', turn, { once: true }); } else turn();
})(window);
