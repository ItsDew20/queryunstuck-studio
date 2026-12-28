# YouTube Short copy: qu-002

## title_options
1. Spark Shuffle Explained: Who Moves the Rows? #shorts
2. Spark Shuffle: Map Tasks or Reduce Tasks?
3. Spark Shuffle Visualized: Map Side to Reduce Side

## description
Interview question: who moves the rows in a Spark shuffle? Both. Map tasks write them, reduce tasks pull them.

It is expensive because of disk I/O, serialization and network I/O. Check your shuffle partitions: the Spark SQL default is 200, and AQE merges small ones.

#spark #dataengineering #shorts

More data engineering visuals: https://queryunstuck.in

## tags
spark shuffle, apache spark, spark shuffle explained, spark join performance, spark groupBy, spark AQE, broadcast join, data engineering, data engineering interview, spark interview questions, big data, queryunstuck

## category
Education
