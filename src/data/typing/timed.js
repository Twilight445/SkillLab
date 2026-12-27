// Each paragraph describes one stop on a travelling library route.
const english = [
  'The district library began a mobile reading service in July. A small blue van carried books to villages along the river. Every Monday, the driver checked the tyres while two volunteers loaded the shelves. They kept the books for young readers near the door so that children could reach them without help.',
  'At the first stop, the school had already opened its gates. A teacher placed three chairs under a mango tree and brought out a register. Each child could borrow two books for a week. Before leaving, the children wrote their names and the titles of their books in the register.',
  'A sudden shower delayed the trip to the next village. The team moved the wooden boxes away from the windows and covered them with a sheet. When the rain stopped, a group of farmers arrived to ask for a guide to growing vegetables during the winter months.',
  'At noon the van reached a busy market. A shopkeeper offered a table for the display of new arrivals. Among the books were a collection of stories from Odisha, a map of the coast and a handbook on safe drinking water. The map drew the largest crowd.',
  'The team noticed that several readers had trouble reading small print. On Tuesday, the librarian sent a request for five large print editions and a set of audio recordings. She also asked the local college to arrange a weekly reading session for older residents.',
  'By the end of August, the service had registered more than 300 readers. The staff compared the daily entries with the monthly report and corrected two dates. They then marked the villages on a wall map and planned a shorter route for the next journey.',
  'One afternoon a student returned a book with a letter tucked inside. The letter described a bird with a long beak and bright blue wings. A volunteer helped the student find a picture of the bird in a field guide and record its name in a notebook.',
  'On the last Friday of the month, the library held a meeting in the community hall. Parents suggested a later visit on school days. The driver explained that the bridge closed at sunset. After a short discussion, everyone agreed to try a Saturday morning visit instead.',
  'Before the next trip, the team printed a fresh timetable in English and Odia. Copies went to the post office, the health centre and each school on the route. The notice gave the arrival time, the return date and a telephone number for anyone who needed assistance.',
  'The van returned to the library at four in the afternoon. Two assistants sorted the books by subject, checked each cover and set aside the damaged copies. Once the shelves were clean, the librarian turned off the lights and locked the door for the evening.',
].join(' ')

const odia = [
  'ଆମ ଗାଁରେ ଗୋଟିଏ ଛୋଟ ପାଠାଗାର ଅଛି। ପାଠାଗାର ସାମ୍ନାରେ ଏକ ବଡ଼ ଆମ୍ବ ଗଛ ଅଛି। ପ୍ରତିଦିନ ସକାଳେ ଗାଁର ଲୋକମାନେ ସେଠାକୁ ଖବରକାଗଜ ପଢ଼ିବା ପାଇଁ ଆସନ୍ତି।',
  'ଗତ ରବିବାର ଦିନ ଆମେ ସମସ୍ତେ ମିଶି ପାଠାଗାର ସଫା କଲୁ। ପୁରୁଣା ବହିଗୁଡ଼ିକୁ ସଜାଡ଼ି ରଖିଲୁ। ଛୋଟ ପିଲାମାନଙ୍କ ପାଇଁ ଗୋଟିଏ ଅଲଗା ଘରେ ଚିତ୍ର ବହି ଓ ଗପ ବହି ରଖାଗଲା।',
  'ସ୍କୁଲ ଛୁଟି ପରେ ପିଲାମାନେ ପାଠାଗାରକୁ ଆସିଲେ। ଶିକ୍ଷକ ସେମାନଙ୍କୁ ଗୋଟିଏ ସୁନ୍ଦର ଗପ ପଢ଼ି ଶୁଣାଇଲେ। ଗପ ଶେଷ ହେବା ପରେ ପିଲାମାନେ ନିଜ ନିଜ ଖାତାରେ ଚିତ୍ର ଆଙ୍କିଲେ।',
  'ସଞ୍ଜ ବେଳେ ଗାଁର କିଛି ଯୁବକ ଏକ ସଭା କଲେ। ପାଖ ଗାଁରେ ରହୁଥିବା ପିଲାମାନଙ୍କ ପାଖକୁ ବହି ପଠାଇବା ପାଇଁ ସେମାନେ ଏକ ଯୋଜନା କଲେ। ଏହି କାମ ପାଇଁ ଦୁଇଟି ସାଇକେଲ ଦରକାର ହେଲା।',
  'ସୋମବାର ସକାଳେ ଦୁଇ ଜଣ ଛାତ୍ର ବହି ନେଇ ବାହାରିଲେ। ରାସ୍ତାରେ ଗୋଟିଏ ନଦୀ ପଡ଼ିଲା। ପୋଲ ପାର ହୋଇ ସେମାନେ ପାଖ ଗାଁର ସ୍କୁଲରେ ପହଞ୍ଚିଲେ। ସେଠାରେ ଶିକ୍ଷକ ଓ ପିଲାମାନେ ସେମାନଙ୍କୁ ସ୍ୱାଗତ କଲେ।',
  'ପ୍ରତ୍ୟେକ ପିଲା ନିଜ ପସନ୍ଦର ଗୋଟିଏ ବହି ବାଛିଲା। ଶିକ୍ଷକ ଗୋଟିଏ ଖାତାରେ ପିଲାର ନାମ ଓ ବହିର ନାମ ଲେଖିଲେ। ସାତ ଦିନ ପରେ ବହି ଫେରାଇବାକୁ ସେ ସମସ୍ତଙ୍କୁ କହିଲେ।',
  'ମାସ ଶେଷରେ ଆଉ ଏକ ସଭା ହେଲା। ଗାଁର ଲୋକମାନେ ପିଲାମାନଙ୍କ ଆଗ୍ରହ ଦେଖି ଖୁସି ହେଲେ। ସେମାନେ ପାଠାଗାର ପାଇଁ ନୂଆ ବହି କିଣିବାକୁ ନିଷ୍ପତ୍ତି ନେଲେ। ଆମେ ସମସ୍ତେ ମିଶି ବହିର ତାଲିକା ତିଆରି କଲୁ।',
].join(' ')

// Continue at the beginning for fast typists.
export const TIMED_PASSAGES = { en: english, or: odia }
