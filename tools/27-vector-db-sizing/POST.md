"A million vectors is fine" is how a vector database ends up out of memory in its first week.

Tool 27 of the 100 zero-server micro-tools: the Vector DB Sizing and Cost Estimator.

Put in documents, chunks per document, dimensions, precision, replicas, an index overhead factor, metadata bytes per vector, a storage price and the RAM you have per replica. It returns the vector count, the bytes per vector, the raw size, the size with index overhead, the total across replicas, the per-replica figure that a node actually has to hold, and the monthly cost.

The precision comparison is usually the interesting part: float32, float16, int8 and binary, with bytes per vector, size, cost and the saving against float32. The same corpus at int8 is often a quarter of the bill, and nobody puts that number in the design doc.

It also flags what gets missed: metadata heavier than the vector itself, binary quantisation with dimensions that are not a multiple of eight, a corpus past 100M vectors, a zero price, and a single replica with no failover.

No account, no pricing feed, no engine connection: one HTML file, offline, network off.

What it does not do: it is arithmetic on your assumptions. It does not know your engine's real overhead, how much of the index stays in RAM, what a managed service charges, or what the embedding run that filled the index cost.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#VectorDatabase #RAG #CapacityPlanning #FinOps #ZeroServer
