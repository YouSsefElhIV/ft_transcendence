# ft_transcendence

Youssef: 
  - basic authentications
  - Oauth2.0
  - 2FA
  - admin panel and actions.

Zakaria:
  - chass game play.
  - 2v2 chess mode. 
  - friends system (send, accept, refuse, and its notifications).

Othman:
  - profile managment. (display user data, game history, progress chart...)
  - game history with advance search (filter by win/loss/draw, search by username, search by piece color, by date...)
  - general settings (change username, change password, change profile picture...).

### Elo Rating System

E1 = 1/(1 + 10 ^ (R2 - R1)/400) = Expected Score for player 1 to win

R1 = player rating (elo)
R2 = opponent rating (elo)

E2 = 1 - E2 = Expected Score for player 1 to win


2=> Calculate the Actual Rating Change

R = R + K * (S - E)

R = elo rating
K = K-factor, it's dyanamic number between 10 and 40 (" I use 40 for new players and 20 for old player and 10 for GrandMaster)
S = Actual Score [ 1 if the player win / 0 if the player lose / 0.5 if the player draw]
E = Expected Score









FIXED... dont check redis, the cookie is enough    1- big issue in verify, its false after a while because i check redis when i should only check for the token if its vald the we role.
FIXED... it was an infinit loop with the routes... 2- IDK what is with the component /login/verify .... doesnt load when the token is present.....
FIXED...                                           3- delete cookie after user
FIXED...                                           4- otp status in the verifyEmail component.
FIXED...                                           5- resend otp in the verifyEmail component.
FIXED...                                           6- error in redirect after otp verification fro 2FA.