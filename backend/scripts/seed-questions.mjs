import { connectDB } from '../src/config/db.js';
import Question from '../src/models/Question.model.js';
import mongoose from 'mongoose';

// Original AI-written practice items. Each answer is computed and explained here;
// review the complete bank with a subject expert before real use.
const rows = [];
const add = (type, topic, difficulty, text, options, correctIndex, explanation, tags = []) => rows.push({
  seedKey: `mcq-${rows.length + 1}`, type, topic, difficulty, text, options, correctIndex, explanation, tags,
});

// Quantitative aptitude (14)
add('aptitude','Quantitative','easy','A notebook costs ₹80 after a 20% discount. What was its marked price?',['₹90','₹96','₹100','₹120'],2,'₹80 is 80% of the marked price, so 80 ÷ 0.8 = ₹100.');
add('aptitude','Quantitative','easy','A train covers 150 km in 2.5 hours. What is its average speed?',['50 km/h','55 km/h','60 km/h','65 km/h'],2,'Average speed is distance divided by time: 150 ÷ 2.5 = 60 km/h.');
add('aptitude','Quantitative','easy','The ratio of red to blue pens is 3:5. If there are 40 pens, how many are blue?',['15','20','25','30'],2,'There are 8 equal parts; each is 40 ÷ 8 = 5, so blue pens are 5 × 5 = 25.');
add('aptitude','Quantitative','easy','What is the simple interest on ₹2,000 at 5% per year for 3 years?',['₹250','₹300','₹350','₹400'],1,'Simple interest = 2000 × 5 × 3 ÷ 100 = ₹300.');
add('aptitude','Quantitative','medium','The mean of 12, 15, 18 and x is 16. Find x.',['17','18','19','20'],2,'The total must be 4 × 16 = 64; the known values total 45, so x = 19.');
add('aptitude','Quantitative','medium','A can finish a task in 12 days and B in 6 days. Working together, how many days do they need?',['3','4','6','9'],1,'Their daily rates add to 1/12 + 1/6 = 1/4 task, so they need 4 days.');
add('aptitude','Quantitative','medium','A quantity rises from 80 to 100. What is the percentage increase?',['20%','25%','30%','80%'],1,'Increase is 20; 20 ÷ 80 × 100 = 25%.');
add('aptitude','Quantitative','easy','A bag contains 4 green and 6 yellow balls. What is the chance of drawing green?',['1/5','2/5','3/5','4/5'],1,'There are 4 favorable outcomes among 10 balls: 4/10 = 2/5.');
add('aptitude','Quantitative','medium','Solve 3x + 7 = 28.',['5','6','7','8'],2,'Subtract 7 to get 3x = 21, hence x = 7.');
add('aptitude','Quantitative','medium','A car uses 18 litres of fuel to travel 270 km. How far does it travel per litre?',['12 km','15 km','18 km','20 km'],1,'Mileage is 270 ÷ 18 = 15 km per litre.');
add('aptitude','Quantitative','medium','A ₹500 item is taxed at 8%. What is the total price?',['₹508','₹530','₹540','₹580'],2,'Tax is 0.08 × 500 = ₹40, so the total is ₹540.');
add('aptitude','Quantitative','hard','A rectangle has perimeter 34 cm and length 10 cm. What is its area?',['60 cm²','65 cm²','70 cm²','75 cm²'],2,'2(L + W) = 34 gives W = 7; area is 10 × 7 = 70 cm².');
add('aptitude','Quantitative','medium','What is the least common multiple of 12 and 18?',['24','30','36','72'],2,'12 = 2²×3 and 18 = 2×3²; LCM = 2²×3² = 36.');
add('aptitude','Quantitative','medium','A 120 m train passes a pole in 8 seconds. What is its speed in km/h?',['45','54','60','72'],1,'Speed is 120/8 = 15 m/s; multiplying by 3.6 gives 54 km/h.');

// Logical reasoning (13)
add('aptitude','Logical Reasoning','easy','Find the next number: 2, 5, 8, 11, __.',['12','13','14','15'],2,'Each term increases by 3, so the next term is 14.');
add('aptitude','Logical Reasoning','easy','All tulips are flowers. Which statement must be true?',['Every flower is a tulip','Some tulips are not flowers','Every tulip is a flower','No flower is a tulip'],2,'This restates the given universal relationship; no reverse implication follows.');
add('aptitude','Logical Reasoning','medium','Mira faces north, turns right, then turns around. Which direction does she face?',['North','South','East','West'],3,'A right turn from north faces east; turning around faces west.');
add('aptitude','Logical Reasoning','medium','In a code, each letter moves one place forward: CAT becomes DBU. How is DOG written?',['EPH','EOG','CNE','FQI'],0,'D→E, O→P and G→H, giving EPH.');
add('aptitude','Logical Reasoning','easy','Ravi is older than Neel; Neel is older than Isha. Who is youngest?',['Ravi','Neel','Isha','Cannot tell'],2,'The order is Ravi > Neel > Isha in age, so Isha is youngest.');
add('aptitude','Logical Reasoning','medium','Choose the item that does not belong: square, triangle, cube, circle.',['Square','Triangle','Cube','Circle'],2,'A cube is three-dimensional; the others are plane figures.');
add('aptitude','Logical Reasoning','medium','Complete the pattern: AZ, BY, CX, __.',['DW','DX','EV','CW'],0,'The first letter advances while the second retreats: D and W.');
add('aptitude','Logical Reasoning','easy','If today is Tuesday, what day will it be 10 days from today?',['Thursday','Friday','Saturday','Sunday'],1,'Ten days is 7 + 3 days; Tuesday plus 3 days is Friday.');
add('aptitude','Logical Reasoning','medium','A is left of B, and C is right of B. Which order is correct from left to right?',['A, B, C','B, A, C','C, B, A','A, C, B'],0,'A is before B and C after B, giving A, B, C.');
add('aptitude','Logical Reasoning','medium','Find the next letter: B, E, H, K, __.',['L','M','N','O'],2,'Letters advance by three positions, so K advances to N.');
add('aptitude','Logical Reasoning','hard','Some coders are designers. All designers are readers. What follows?',['All coders are readers','Some coders are readers','No coder is a reader','All readers are designers'],1,'The coders who are designers must be readers, so some coders are readers.');
add('aptitude','Logical Reasoning','medium','Four people stand in a line. Ana is before Bala; Charu is after Bala. Which must be true?',['Ana is before Charu','Charu is before Ana','Bala is last','Ana is last'],0,'Ana < Bala < Charu, so Ana is before Charu.');
add('aptitude','Logical Reasoning','medium','A clock shows 3:00. What is the smaller angle between its hands?',['60°','75°','90°','120°'],2,'At 3:00 the minute hand is at 12 and the hour hand at 3: a 90° angle.');

// Verbal reasoning (13)
add('aptitude','Verbal','easy','Choose the closest meaning of “concise”.',['Brief','Unclear','Angry','Delayed'],0,'Concise means expressing something in few words; “brief” is closest.');
add('aptitude','Verbal','easy','Choose the opposite of “scarce”.',['Rare','Limited','Abundant','Missing'],2,'Scarce means in short supply; abundant is its opposite.');
add('aptitude','Verbal','medium','Complete the sentence: Neither the coach nor the players ___ ready.',['is','was','are','has'],2,'With “neither…nor,” the verb agrees with the nearer plural subject “players”: are.');
add('aptitude','Verbal','easy','Which spelling is correct?',['Accomodate','Acommodate','Accommodate','Accommadate'],2,'The standard spelling is accommodate, with double c and double m.');
add('aptitude','Verbal','medium','In “The proposal was rejected because it lacked evidence,” what does “lacked” mean?',['Contained','Was missing','Presented','Examined'],1,'“Lacked evidence” means evidence was missing.');
add('aptitude','Verbal','medium','Choose the grammatically correct sentence.',['She don’t like tea.','She doesn’t likes tea.','She doesn’t like tea.','She not like tea.'],2,'After “doesn’t,” use the base verb “like.”');
add('aptitude','Verbal','easy','What is the plural of “analysis”?',['Analysises','Analyses','Analysis','Analysi'],1,'The plural form of analysis is analyses.');
add('aptitude','Verbal','medium','Complete the analogy: Seed is to plant as egg is to ___.',['Nest','Bird','Feather','Shell'],1,'A seed can grow into a plant; an egg can develop into a bird.');
add('aptitude','Verbal','easy','Choose the best connector: The road was flooded, ___ the match was postponed.',['because','therefore','although','unless'],1,'“Therefore” correctly introduces the result of the flooded road.');
add('aptitude','Verbal','medium','Choose the correctly punctuated sentence.',['“We are ready”, said Dev.','“We are ready,” said Dev.','“We are ready” said, Dev.','We are ready,” said Dev.'],1,'The comma belongs inside the closing quotation mark before the dialogue tag.');
add('aptitude','Verbal','medium','Which word means “to make less severe”?',['Intensify','Alleviate','Complicate','Prohibit'],1,'Alleviate means to reduce pain, difficulty or severity.');
add('aptitude','Verbal','medium','Choose the correct form: The team has ___ its final report.',['submit','submitted','submitting','submits'],1,'Present perfect uses has + past participle: submitted.');
add('aptitude','Verbal','hard','A notice says, “Applicants may submit either a transcript or a provisional certificate.” What is allowed?',['Both documents are mandatory','Either listed document is acceptable','Only a transcript is accepted','Neither document is accepted'],1,'“Either A or B” permits one of the two alternatives.');

// Technical MCQs (40): DSA (6), DBMS (6), OS (6), CN (6), OOP (6), SQL (6), mixed fundamentals (4).
add('technical','DSA Basics','easy','Which data structure follows last-in, first-out order?',['Queue','Stack','Heap','Graph'],1,'A stack removes its most recently added item first (LIFO).');
add('technical','DSA Basics','easy','Binary search on a sorted array takes what time in the worst case?',['O(1)','O(log n)','O(n)','O(n log n)'],1,'Each comparison halves the remaining search interval, giving logarithmic time.');
add('technical','DSA Basics','medium','Which traversal of a binary search tree visits keys in sorted order?',['Preorder','Inorder','Postorder','Level order'],1,'Inorder visits left subtree, node, then right subtree; BST keys therefore appear sorted.');
add('technical','DSA Basics','medium','Which structure is most suitable for breadth-first search?',['Stack','Queue','Hash set','Min-heap'],1,'BFS explores nodes in discovery order, which a FIFO queue provides.');
add('technical','DSA Basics','medium','What is the average lookup time of a well-distributed hash table?',['O(1)','O(log n)','O(n)','O(n²)'],0,'With a suitable hash function and controlled load, expected lookup is constant time.');
add('technical','DSA Basics','hard','What is the worst-case time to merge two sorted arrays of lengths m and n?',['O(log(m+n))','O(m+n)','O(mn)','O(m log n)'],1,'Each element is inspected and copied at most once, so work is linear in m+n.');
add('technical','DBMS','easy','Which key uniquely identifies each row in a table?',['Foreign key','Primary key','Candidate value','Index page'],1,'A primary key uniquely identifies a table row.');
add('technical','DBMS','medium','Which ACID property makes a committed transaction survive a system crash?',['Atomicity','Consistency','Isolation','Durability'],3,'Durability means committed changes persist despite failures.');
add('technical','DBMS','medium','A foreign key usually references which key in another table?',['Primary key','Composite index only','Trigger','View'],0,'A foreign key references a candidate key, commonly the other table’s primary key.');
add('technical','DBMS','medium','What is a main purpose of normalization?',['Duplicate more data','Reduce update anomalies','Remove all keys','Encrypt columns'],1,'Normalization structures data to reduce unnecessary duplication and anomalies.');
add('technical','DBMS','easy','Which command permanently saves the current transaction?',['ROLLBACK','COMMIT','DROP','GRANT'],1,'COMMIT makes the transaction’s changes permanent.');
add('technical','DBMS','hard','In a B-tree index, why are leaf nodes commonly linked?',['To support efficient range scans','To enforce foreign keys','To store passwords','To avoid all tree balancing'],0,'Linked leaves let a range scan move through ordered keys without repeated root searches.');
add('technical','Operating Systems','easy','Which component chooses a ready process to run on a CPU?',['Scheduler','Linker','Compiler','Loader'],0,'The CPU scheduler selects a process from the ready queue.');
add('technical','Operating Systems','medium','Two processes each wait for a resource held by the other, forming a cycle. What condition is this?',['Paging','Deadlock','Compilation','Context switch'],1,'A cycle of processes waiting for one another’s resources is a deadlock.');
add('technical','Operating Systems','medium','What is a context switch?',['Changing the running process and restoring another process state','Converting source code to machine code','Moving a file to another folder','Changing a user password'],0,'The OS saves one execution state and restores another so a different task can run.');
add('technical','Operating Systems','easy','Which memory is typically volatile and directly used for active programs?',['RAM','SSD','ROM','Optical disc'],0,'RAM is volatile working memory used by running programs.');
add('technical','Operating Systems','medium','Virtual memory lets a system do what?',['Use secondary storage to extend addressable memory','Run without an operating system','Make every disk access constant time','Replace CPU registers'],0,'Virtual memory maps addresses to RAM and can keep inactive pages on secondary storage.');
add('technical','Operating Systems','hard','What does a semaphore commonly help coordinate?',['Concurrent access to shared resources','Source code formatting','Disk partition names','Network routing tables'],0,'A semaphore controls access or signaling among concurrent threads or processes.');
add('technical','Computer Networks','easy','Which protocol translates a domain name to an IP address?',['DNS','DHCP','FTP','SMTP'],0,'DNS resolves human-readable names to IP addresses.');
add('technical','Computer Networks','medium','Which transport protocol provides ordered, reliable byte delivery?',['UDP','TCP','IP','ARP'],1,'TCP provides reliable, ordered delivery through acknowledgements and retransmission.');
add('technical','Computer Networks','easy','Which device primarily forwards frames within a local network using MAC addresses?',['Switch','Repeater','Modem','Firewall'],0,'A layer-2 switch forwards Ethernet frames using its MAC address table.');
add('technical','Computer Networks','medium','What does HTTPS add to HTTP in typical web communication?',['TLS protection','A different SQL engine','Automatic DNS hosting','A larger IP address'],0,'HTTPS uses TLS to provide encryption and server authentication for HTTP traffic.');
add('technical','Computer Networks','medium','Which address is used to deliver a packet between IP networks?',['IP address','Process ID','MAC vendor name','File path'],0,'Routers use destination IP addresses to forward packets between networks.');
add('technical','Computer Networks','hard','What is the purpose of a subnet mask?',['Separate network and host portions of an IPv4 address','Encrypt a packet payload','Assign a process priority','Name a web page'],0,'The mask indicates which address bits identify the network and which identify hosts.');
add('technical','OOP','easy','Which OOP idea hides internal state behind a public interface?',['Encapsulation','Inheritance','Recursion','Polymorphism'],0,'Encapsulation groups state and behavior while controlling access through an interface.');
add('technical','OOP','medium','When a subclass provides its own version of a parent method, this is commonly called what?',['Overriding','Overloading','Casting','Instantiating'],0,'Method overriding replaces inherited behavior for that method in a subclass.');
add('technical','OOP','medium','Which concept lets one interface represent objects with different implementations?',['Polymorphism','Compilation','Normalization','Serialization'],0,'Polymorphism allows the same interface or operation to dispatch to different implementations.');
add('technical','OOP','easy','What is a constructor primarily used for?',['Initialize a new object','Destroy a database','Sort an array','Catch every exception'],0,'A constructor sets up an object when it is created.');
add('technical','OOP','medium','A class derived from another class most directly uses which concept?',['Inheritance','Encapsulation','Aggregation only','Memoization'],0,'Inheritance defines a derived class based on another class’s behavior and state.');
add('technical','OOP','hard','Which design choice best supports substituting a subtype wherever its base type is expected?',['Honor the base type’s behavioral contract','Expose every field publicly','Return unrelated types from overrides','Require callers to inspect concrete class names'],0,'Subtypes should preserve the expectations and behavior promised by the base type.');
add('technical','SQL','easy','Which SQL clause filters rows before grouping?',['WHERE','HAVING','ORDER BY','LIMIT'],0,'WHERE filters input rows before GROUP BY processing.');
add('technical','SQL','medium','Which clause filters groups after aggregate calculations?',['WHERE','HAVING','FROM','VALUES'],1,'HAVING applies conditions to groups, often using aggregate expressions.');
add('technical','SQL','easy','Which join returns rows with matching values in both tables only?',['INNER JOIN','LEFT JOIN','CROSS JOIN','FULL JOIN'],0,'An inner join keeps only rows that satisfy the join condition on both sides.');
add('technical','SQL','medium','How do you count all rows in a table named orders?',['SELECT COUNT(*) FROM orders;','SELECT SUM(*) FROM orders;','COUNT orders;','SELECT ROWS FROM orders;'],0,'COUNT(*) counts rows returned from the table.');
add('technical','SQL','medium','Which statement changes existing rows in a table?',['UPDATE','ALTER','CREATE','GRANT'],0,'UPDATE modifies values in existing rows.');
add('technical','SQL','hard','What does a LEFT JOIN do when a left row has no match?',['Keeps the left row and supplies NULLs for right-side columns','Drops the left row','Duplicates every right row','Raises an error'],0,'A left join retains all left-side rows; unmatched right-side fields are NULL.');
add('technical','Programming Fundamentals','easy','What is the value of a Boolean expression that is true AND false?',['true','false','null','undefined'],1,'Logical AND is true only when both operands are true.');
add('technical','Programming Fundamentals','medium','What is recursion?',['A function calling itself on a smaller or simpler problem','A loop that never ends','A database row reference','A network retry policy'],0,'Recursive solutions call themselves on a reduced problem, usually with a base case.');
add('technical','Programming Fundamentals','medium','What is the primary purpose of a unit test?',['Check a small unit of behavior in isolation','Benchmark an entire data center','Deploy a release','Compress source files'],0,'A unit test verifies a focused behavior, typically with dependencies isolated.');
add('technical','Programming Fundamentals','easy','In most programming languages, what does an array index identify?',['An element position','A network port','A class method only','A database server'],0,'An array index selects an element by its position in the collection.');

if (rows.filter((row) => row.type === 'aptitude').length !== 40 || rows.filter((row) => row.type === 'technical').length !== 40) {
  throw new Error('Seed bank must contain exactly 40 questions of each type');
}

try {
  await connectDB();
  for (const row of rows) {
    await Question.updateOne({ seedKey: row.seedKey }, { $set: row }, { upsert: true, runValidators: true });
  }
  console.log(`Seeded or updated ${rows.length} curated MCQs; no records were deleted.`);
} finally {
  await mongoose.disconnect();
}
