# Semester reflections

## Prompting agents

I learned how to prompt agents correctly.

When I give an agent a task, I mention how serious the issue is. I state the wish for the implementation, meaning what I want to achieve with it. I also say what I really want the agent to do.

The level of knowledge is very important. The agent needs to know what I know and what I do not know, and how far it should trust me.

I specify whether I expect a simple fix, whether the agent should look for simple fixes along the way, or whether the job is to make something.

I also tell the agent that I want it to be confident about what it has made. That makes it check the work better.

The setup has to be correct. The agent needs to be able to test what it creates. It needs access to those methods, and it needs to know how to use them.

It is also nice to add where the value is created in that task, for the client or for whoever the work is for.

For review, I check the work with models from different families. For example Astra from OpenAI against Neon from Google, or Cursor against Opus. Those models think in different ways and see different things, which makes the review more independent.

From now on I will put these points in the prompt, and I will review with a model from another family.
