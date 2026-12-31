After analysis and and building from sprint 2 12 october.

To 30 October I have buildt the first version of Proof of concept there I discovered that splitting the the pipeline in capture, digest, structure, buildt is a valid way to set up a website reconstruction in framer
**What did I buildt**
I made a POC which tested out a lot of ideas at once to see how they work see opportunities and improve on that base.

The first prototype captured page structure, styles and screenshots, and AI agent used all of that inforation to buil framer components

The implementation had coverage checks

capture stoped at every width for confirmation

proposed section matches were made

Sections for review then agent bundeled their data into digest 

The was pipeline was buildt to capture 3 sizes at once

coverrege check looked for capture gaps

**Result**
From a comparison agains framer native ai agent it seemed that, framer agent rebuild the page faster, and better but not without mistakes, I discovered that an CLI agent takes a long time to analyse and build components with CLI it did not have the same overview as the framer Agent had. 

Sript stopped at capturing one button per category

Capture stopping at every confiramtion like, sections review and proposed section mateches did not add any value because a human was not able to review the digests.

Covarege check did not prove usefull, a good implementation of the script could replace it without the time overhead

**What is the recommendation**


but I discovered that it takes a long time it took 34 minutes to run the pipeline on 
From this point 

Simplify the pipeline use fewer steps, 

pass less data to the agent by defining an agreed digest contract

Capture buttons as variants

Capture widths without developer confirmation to save time

Ultimately when the pipeline was analysed it was choose to limit the amount of information that an agent has to take in, Coverage check, section matches and section review were removed because due to "context rot" the higher the context was the worse the output got.

**Reflection**
During this sprint I leaned that a good test setup with metrics questions and expected result is very important to evaluate the results of the test. 

