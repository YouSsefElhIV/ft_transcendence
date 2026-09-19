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








# Youssef section:
  - update errors for like when the token is not in redis ( mainly when the exception Username not found is triggered... ) !!!!!
  - update that global exception class to better handle errors.

  - start 2FA flow.
    -- the otp for 2fa indeed needs a protecting using a special token ==> authority.