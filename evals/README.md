# Evaluation scenarios

Realistic tasks for checking that the skills lead agents to good results.
Each file in [`scenarios/`](scenarios) has the prompt to give an agent, the
skills it exercises, and what a good run does and delivers, how to verify
it, and the common ways runs go wrong.

`pnpm validate` checks that every scenario has these sections and names
skills that exist. The scenarios themselves are run by hand: they need a
coding agent, an LLM and often a native toolchain, so CI does not run them
and needs no credentials.

## Running one

1. Install the skills into an empty directory, for the agent under test:
   `npx skills add soundor/skills -a <agent> -y` (or from a checkout:
   `npx skills add /path/to/skills -a <agent> -y`).
2. Start the agent there and give it the scenario's prompt, unchanged.
3. Let it finish without hints. Then go through **Verification** and
   **Common failures**, and note which skills it loaded.
4. Record the result in [RESULTS.md](RESULTS.md): the date, agent and
   model, Soundor version, skills commit, pass or fail per verification
   item, and what went wrong.

Compare runs of the same scenario before and after changing a skill; one
run is an anecdote, several are evidence.
