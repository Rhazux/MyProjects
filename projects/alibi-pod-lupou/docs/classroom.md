# Classroom walkthrough

Follow the [setup guide](../README.md#run-on-windows) and open [the local app](http://127.0.0.1:3000).

![A witness statement and camera evidence ready to compare in the library case.](images/workspace.png)

1. Select **Leaving the library**. Ask the class to predict the verdict before clicking **Check statement**. The witness denies leaving after 6:00 p.m. The camera records that same witness leaving at 6:20 p.m.
2. Select **Person on camera** and check again. Ask which words changed. The time stayed the same, but the camera now shows *an unidentified person*. Inspect the highlighted evidence and the question for the witness.
3. Select **Time of departure**. Both accounts identify the same person, event and time. Read the follow-up question aloud and discuss what else the witness might remember.
4. Edit a word in either text. The case becomes **Custom case** and the old verdict clears. Click **Check statement** to assess the new pair.

![The inconclusive result, including quoted excerpts and a follow-up question.](images/verdict.png)

The browser sends the two texts to the local server. The server asks the model to assess the connection and verifies that each highlighted excerpt occurs exactly in its source. That check lets students point to the words behind a verdict and discuss whether the explanation follows from them.

[Trace a request through the code](architecture.md) · [Back to the project](../README.md)
