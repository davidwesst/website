---
title: "How Much Polish Is Enough Polish?"
date: 2026-12-30
youtube: "https://youtu.be/lPaEjjJJ5Es"
summary: "We made it to the end of the year! I take the first level of Project Passenger’s playable slice for a spin, talk about how a few bits of polish changed my plans, and ask how much polish is enough to start playtesting."
topics:
  - gamedev
  - game-development
  - project-passenger
  - devlog
  - video
banner:
  src: ./thumbnail.png
  alt: "David Wesst at Gate 5 in Project Passenger, beside the text How much polish do I need?"
---

## Studio Log — Iteration 10

### December 16

Started back into development again this afternoon which felt pretty good. The marketing stuff, as good as felt, still needs to be refined properly to try and automate. I think a marketing spreadsheet where I put something in it each day will be a better start than trying to pollute the GitHub.

### December 18

Reviewed the story beats for the first chapter along with the full game story outline and moved it into the documentation repository. There are a few pieces I'm unsure of that I know can only be worked out through playtesting, so getting to a grey-box playtest version needs to be the priority.

That playtest version will be v0.2. Art integration to make it more shareable will have to wait until v0.3.

After that, I added the few missing detailed mechanics to the backlog that should help complete the game. Things like the client and peer relationships. They are important if the story is going to flow the way I think it is, but not until I have the first chapter fully playable as a grey-box prototype.

What I am appreciating about the narrative design is how it works well with the constraints I've set. So far, a single airport terminal is needed, which means the emphasis of the design and development will be in that one level-- which is probably good for my first game. 😅

### December 20

Took a couple of days off to enjoy the start of the winter break with family, but got back to work on implementing some of the final gameplay features I think are needed to make the first chapter completely playable.

Everything is almost done, but starting tomorrow I need to focus on implementing the chapter as a storyline for that the player can play through. I think as I start to implement it with more detail, I will find some gaps in terms of the game’s functionality. I’ll have to log it as I go, which isn’t the best in terms of planning— but the best option I have for learning as I go.

As long as I don’t add whole new gameplay features, I should be good. I expect it to be a lot of tooling and sort of “glue code” to make what I have in my head come alive on the screen. More specifically, I think a scenario or stage-setup tool is going to be important. I also think that visualizing each stage (or beat as I called them in code) needs to be reviewed with more depth. I’ll probably draw out some visualizations to help me plan out each stage.

Anyway— good way to break the ice today on a break. Hopefully tomorrow the devil _won’t_ be in the details.

### December 21

Managed to merge all the core gameplay features and now it feels like there is almost too much in the test scenario.

There are still a couple of things to implement, more specifically the ability to rebook your flight if you miss it and the ability to do in-game cut scenes to provide more story context. I’m also betting that I’m going to need to implement some level design tools to help me keep each stage within the chapter organized.

All in all though it is feeling good. I know I’m focusing heavily on implementation, but I really want to get this first chapter implemented. Still, rather than a test level, I need to build a first cut of the real first level.

I think I’ll tackle that tomorrow.

### December 22

Didn’t get much done today as I focused on resolving an administrative issue for my personal / side consulting account.

However, I did start drawing out a new terminal map that will be used in the chapters as the main location for the duration of the game.

 I realized that the terminal doesn’t need to be static for the duration of the game, as the story can be that the terminal is being refreshed as the game progresses to add features, more gates, and more complexity overall. I’m going to focus on just the first chapter and making sure all the locations and level components to complete the level.

It adds some additional scope for the game for sure, but scope that I think is reasonable. I’ll have to validate that it is doable at the art stage when I implement by implementing multiple versions as ensuring I have all the art I need (or make requests for the art, assuming it works).

### December 23

As much as I wanted to get some level design done, I decided a break was in order as the full-time job is closed until the new year. Wanted to spend some time with Breath of the Wild and hanging out with family.

Rest is important, and it doesn’t come often, so might as well get some rest while I can.

### December 26

Managed to break the gamedev break by tackling a couple of minor polish features that will be needed to make it feel a little more complete and playable.

That also forces me to look through the backlog and get myself reorganized. Seems like I’m breezing through everything but I know there is more detail work to do.

At this point, I think I’m going to fight the feeling of getting it just good enough to be playable and just make it playable. There is a bit more thinking to do with that, in terms of coordinating my marketing with making it playable— but I need to accept I’m going to get it wrong and just try something consistently.

Level design needs to be next.

### December 27

More of break day rather than a game design day, but had some thoughts about making an enhanced map around Winnipeg airport as I think it will provide enough scope to cover the duration of the game.

Starting brainstorming some additional interesting locations that could be used too.

In any case— going to design the airport terminal with growth in mind. I even have some more rationalizing it that I think fits into the bigger story.

But just need to spend time drawing it out now.

### December 29

Forgot to write the log for yesterday as I had a holiday DnD party to attend.

Between yesterday and today I managed to get the first level sorted in what I’m calling the “playable slice”. I need to work on some minor details, but I am extending the milestone for the playable slice by one more iteration so I can put together the first chapter and play through it.

I spoke about it in the devlog I recorded tonight, but the amount of polish needed to get this slice together definitely surprised me. Still, despite my planning going out the window this iteration— the result really shows the game coming together.

The game is like a sandbox style RPG, so the player can explore the simulation while trying to achieve their goals. Plus, the addition of being able to rebook your flights adds more flexible to the gameplay as a whole.

I’m looking forward to adding more levels next iteration and seeing if I can get the playable slice to come together.
