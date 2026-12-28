audio_name: QueryUnstuck – Spark shuffle

Interview question: who moves the rows in a Spark shuffle? Map tasks or reduce tasks?

Both. Map tasks write them, reduce tasks pull them.

Example: 9 orders in 3 partitions, then GROUP BY customer_id. All A rows must meet in one place.

Map side: each task routes rows by key, roughly hash(key) mod N (a simplified illustration), and writes a file.
Reduce side: each task pulls its blocks from the map outputs, often over the network. A = 21, B = 32, C = 23.

Why it's expensive: disk I/O, serialization and network I/O. Spills add more disk I/O and GC.

What to check: shuffle partitions. The Spark SQL default is 200, and AQE merges small ones. AQE is on by default since Spark 3.2.

Send this to someone with a Spark interview coming.

#spark #apachespark #dataengineering #bigdata #queryunstuck
