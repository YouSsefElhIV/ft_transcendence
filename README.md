# ft_transcendence
Youssef APIs:
/login: for login needs a json body ex:
{
  "username":"admin",
  "password":"admin123",
  "rememberMe":"true" //or false this is for the remember me feature.
}

/register: for registering needs a json body ex:
{
  "username":"admin",
  "password":"admin123",
  "confirmPassword":"admin123",
  "email":"email@gmail.com"
}

/refresh: dont worry about it thats would be used only by me in the front end to refresh the access and refresh tokens when they expire.
{
  "token":"the.refresh.token"
}

![Screenshot](chess.png)


- basic OAuth Done (login, register, otp verification, forgot password, remember me).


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
