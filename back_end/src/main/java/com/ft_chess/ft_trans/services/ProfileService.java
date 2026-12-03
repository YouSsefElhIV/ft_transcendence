package com.ft_chess.ft_trans.services;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import java.awt.image.BufferedImage;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Player;
import com.ft_chess.ft_trans.records.ChangeUsernameRecord;
import com.ft_chess.ft_trans.records.FriendsRecord;
import com.ft_chess.ft_trans.records.FullPlayerDataRecord;
import com.ft_chess.ft_trans.records.GamesRecord;
import com.ft_chess.ft_trans.records.NewUsernameRecord;
import com.ft_chess.ft_trans.records.PlayerDataRecord;
import com.ft_chess.ft_trans.records.TwoFaRecord;
import com.ft_chess.ft_trans.repositories.UserRepo;
import com.ft_chess.ft_trans.repositories.PlayerRepo;
import com.ft_chess.ft_trans.repositories.TokenRepo;
import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.repositories.GameRepo;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class ProfileService {
    private final UserRepo userRepo;
    private final JwtUtils jwtUtils;
    private final PasswordEncoder passwordEncoder;
    private final PlayerRepo playerRepo;
    private final GameRepo gameRepo;
    private final TokenRepo tokenRepo;

    public ResponseEntity<?> getPlayerData(String username, HttpServletRequest request) {

        if (userRepo.existsByUsernameIgnoreCase(username) == false)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User does not exist");

        Cookie[] cookies = request.getCookies();
        String token = null;

        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }

            Long userId = jwtUtils.extractUserId(token);
            Users requestOwner = userRepo.getUsersByUserId(userId)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
            Users userSeached = userRepo.getUsersByUsername(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));

            PlayerDataRecord player = userRepo.getPlayerData(username, userSeached.getUserId());

            if (player == null) {
                return ResponseEntity.status(404).body("User not found");
            }

            boolean is_suspended = false;
            Date current_time = new Date();

            if (player.suspend_time() != null && current_time.before(player.suspend_time()))
                is_suspended = true;

            List<GamesRecord> rapidGames = userRepo.getPlayerGamesByMode(userSeached.getUserId(), 10, "rapid");
            List<GamesRecord> blitzGames = userRepo.getPlayerGamesByMode(userSeached.getUserId(), 10, "blitz");
            List<GamesRecord> bulletGames = userRepo.getPlayerGamesByMode(userSeached.getUserId(), 10, "bullet");
            List<GamesRecord> games = userRepo.getPlayerGames(userSeached.getUserId(), 4);

            List<FriendsRecord> friends = userRepo.getPlayerFriends(userSeached.getUserId(), 3);
            if (requestOwner.getUsername().equals(username)) {

                FullPlayerDataRecord data = new FullPlayerDataRecord(player, games, rapidGames, blitzGames, bulletGames,
                        friends, true, is_suspended);

                return ResponseEntity.status(HttpStatus.OK).body(data);

            } else {

                FullPlayerDataRecord data = new FullPlayerDataRecord(player, games, rapidGames, blitzGames, bulletGames,
                        friends, false, is_suspended);

                return ResponseEntity.status(HttpStatus.OK).body(data);
            }
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid or missing token");

    }

    public ResponseEntity<?> getPlayerGames(String username, HttpServletRequest request, int pageNo, int pageSize,
            String sortByMode, String sortByResult) {

        if (userRepo.existsByUsernameIgnoreCase(username) == false)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User does not exist");

        Users user = userRepo.getUsersByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User nor found"));

        Pageable userPage = PageRequest.of(pageNo, pageSize);

        Page<GamesRecord> gamesSortedByMode = userRepo.getAllPlayersGameWithSorting(user.getUserId(), sortByMode,
                sortByResult, userPage);

        return ResponseEntity.status(HttpStatus.OK).body(gamesSortedByMode);

    }

    public ResponseEntity<?> getPlayerFriends(String username, HttpServletRequest request, int pageNo, int pageSize) {

        if (userRepo.existsByUsernameIgnoreCase(username) == false)
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User does not exist");

        Users user = userRepo.getUsersByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User nor found"));

        Pageable userPage = PageRequest.of(pageNo, pageSize);

        Page<FriendsRecord> friends = userRepo.getPlayerAllFriends(user.getUserId(), userPage);

        return ResponseEntity.status(HttpStatus.OK).body(friends);

    }

    @Transactional
    public ResponseEntity<?> updatePassword(HttpServletRequest request, String currentPassword,
            String password, String confirmPassword) {

        if (!password.equals(confirmPassword)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Passwords must match");
        }

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                if (!user.getOauthProvider().equals("2CHESS")) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("You can't change password for this account");

                }
                if (passwordEncoder.matches(currentPassword, user.getPassword()) == true) {
                    if (currentPassword.equals(password))
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Same password");

                    user.setPassword(passwordEncoder.encode(password));
                    userRepo.save(user);
                    tokenRepo.revokeAllTokens(user.getUserId());
                    return ResponseEntity.status(HttpStatus.OK).body("Password has been changed successfully");
                } else {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Incorrect password");
                }
            }
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> updateTwoFa(HttpServletRequest request, TwoFaRecord twoFa) {

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                if (!passwordEncoder.matches(twoFa.password(), user.getPassword()))
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Invalid password");

                if (!user.getOauthProvider().equals("2CHESS"))
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can't enable 2FA");

                if (twoFa.twoFa() == true) {
                    user.setTwoFa(true);
                    userRepo.save(user);
                    return ResponseEntity.status(200).body("twoFa has been enabled");
                } else if (twoFa.twoFa() == false) {
                    user.setTwoFa(false);
                    userRepo.save(user);
                    return ResponseEntity.status(200).body("twoFa has been disabled");
                }
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> getTwoFaValue(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {

                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                if (!user.getOauthProvider().equals("2CHESS"))
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body("No 2fa for this account");
                return ResponseEntity.status(HttpStatus.OK).body(Map.of("twoFa", user.isTwoFa()));

            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    @Transactional
    public ResponseEntity<?> updateUsername(HttpServletRequest request, ChangeUsernameRecord updateUsername) {

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {

                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));
                if (!user.getOauthProvider().equals("2CHESS"))
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid request");
                Player player = playerRepo.findByPlayerId(user.getUserId())
                        .orElseThrow(() -> new UsernameNotFoundException("Player not found"));

                if (!passwordEncoder.matches(updateUsername.password(), user.getPassword()))
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Wrong password");

                if (player.getUsernameLastUpdate() != null) {

                    LocalDateTime currDate = LocalDateTime.now();
                    LocalDateTime usernameLastUpdated = LocalDateTime
                            .ofInstant(player.getUsernameLastUpdate().toInstant(), ZoneId.systemDefault());

                    if (currDate.isBefore(usernameLastUpdated.plusDays(30)))
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                .body("You can't change your username until " + usernameLastUpdated.plusDays(30));

                }

                // zaissi add this line to make user doesn't change his username in playing game

                List<Games> playingGames = gameRepo.findAllPlayingGameByPlayerId(user.getUserId());
                if (playingGames != null && !playingGames.isEmpty()) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("You can't change your username and you are in the game.");
                }

                if (!user.getUsername().equalsIgnoreCase(updateUsername.username())
                        && userRepo.existsByUsernameIgnoreCase(updateUsername.username()) == true)
                    return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken");

                user.setUsername(updateUsername.username());
                userRepo.save(user);

                player.setUsernameLastUpdate(new Date());
                playerRepo.save(player);

                return ResponseEntity.status(HttpStatus.OK).body("Username has been updated");
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> updateBio(HttpServletRequest request, String newBio) {

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {
                Player player = playerRepo.findByPlayerId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("Player not found"));

                player.setBio(newBio);
                playerRepo.save(player);
                return ResponseEntity.status(HttpStatus.OK).body("Bio has been updated");
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> getProfileData(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));
                Player player = playerRepo.findByPlayerId(user.getUserId())
                        .orElseThrow(() -> new UsernameNotFoundException("Player not found"));

                // later add the picture as well.
                String bio = (player.getBio() != null) ? player.getBio() : "";

                return ResponseEntity.status(HttpStatus.OK).body(Map.of("username", user.getUsername(), "bio", bio));

            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> updatePicture(HttpServletRequest request, MultipartFile image) throws IOException {

        if (image == null || image.isEmpty())
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Missing image");

        if (image.getSize() > 5 * 1024 * 1024)
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body("Image too large");

        String imageType = image.getContentType();

        if (imageType == null || (!imageType.equals("image/png") && !imageType.equals("image/jpeg")))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Wrong image type");

        BufferedImage imageBuffered = ImageIO.read(image.getInputStream());

        if (imageBuffered == null)
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid image");

        if (imageBuffered.getHeight() > 4096 || imageBuffered.getWidth() > 4096
                || (long) imageBuffered.getHeight() * imageBuffered.getWidth() > 4096L * 4096L)
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body("Image too large");

        String format;
        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(image.getBytes()))) {

            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid image");
            }

            ImageReader reader = readers.next();

            try {
                reader.setInput(input);
                format = reader.getFormatName().toLowerCase();
            } finally {
                reader.dispose();
            }
        }

        if (!format.equals("png") && !format.equals("jpeg"))
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid image");

        String imageDir = "/app/uploads/images";
        File dir = new File(imageDir);

        if (!dir.exists())
            dir.mkdirs();

        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                String imageName = UUID.randomUUID()
                        + (format.equals("png") ? ".png" : format.equals("jpeg") ? ".jpeg" : ".jpg");
                Path imagePath = Paths.get("/app/uploads/images/" + imageName);

                Files.write(imagePath, image.getBytes());
                String prevImage = user.getImage();

                user.setImage(imageName);
                userRepo.save(user);

                if (prevImage != null && !prevImage.equals("defaultImage.png")) {
                    Path prevImageDir = Paths.get("/app/uploads/images").toAbsolutePath().normalize();
                    Path prevImagePath = prevImageDir.resolve(prevImage).normalize();
                    if (prevImagePath.startsWith(prevImageDir))
                        Files.deleteIfExists(prevImagePath);
                }

                return ResponseEntity.status(HttpStatus.OK).body("Image has been updated");
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> getPlayerImage(String username) throws IOException {

        Users user = userRepo.getUsersByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        String imageName = user.getImage();

        if (imageName == null || imageName.isBlank())
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("image not found");
        Path imageDir = Paths.get("/app/uploads/images").toAbsolutePath().normalize();
        Path imagePath = imageDir.resolve(imageName).normalize();

        if (!imagePath.startsWith(imageDir))
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("image not found");
        if (!Files.isRegularFile(imagePath))
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("image not found");

        byte[] image = Files.readAllBytes(imagePath);
        MediaType imageType;
        if (imageName.endsWith(".png"))
            imageType = MediaType.IMAGE_PNG;
        else if (imageName.endsWith(".jpeg") || imageName.endsWith(".jpg"))
            imageType = MediaType.IMAGE_JPEG;
        else
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("image not found");

        return ResponseEntity.status(HttpStatus.OK).contentType(imageType).body(image);
    }

    public ResponseEntity<?> getProvider(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {
                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                if (user.getOauthProvider().equals("2CHESS"))
                    return ResponseEntity.status(200).body(Map.of("isOauth2Account", false));
                else if (user.getOauthProvider().equals("intra") || user.getOauthProvider().equals("google"))
                    return ResponseEntity.status(200).body(Map.of("isOauth2Account", true));
            }
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }

    public ResponseEntity<?> oauth2UpdateUsername(HttpServletRequest request, NewUsernameRecord updateUsername) {
        Cookie[] cookies = request.getCookies();
        String token = null;
        if (cookies != null) {
            for (Cookie c : cookies) {
                if (c.getName().equals("accessToken")) {
                    token = c.getValue();
                    break;
                }
            }
            if (token != null) {

                Users user = userRepo.getUsersByUserId(jwtUtils.extractUserId(token))
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));
                if (user.getOauthProvider().equals("2CHESS"))
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid request");
                Player player = playerRepo.findByPlayerId(user.getUserId())
                        .orElseThrow(() -> new UsernameNotFoundException("Player not found"));

                if (player.getUsernameLastUpdate() != null) {

                    LocalDateTime currDate = LocalDateTime.now();
                    LocalDateTime usernameLastUpdated = LocalDateTime
                            .ofInstant(player.getUsernameLastUpdate().toInstant(), ZoneId.systemDefault());

                    if (currDate.isBefore(usernameLastUpdated.plusDays(30)))
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                .body("You can't change your username until " + usernameLastUpdated.plusDays(30));

                }

                // zaissi add this line to make user doesn't change his username in playing game

                List<Games> playingGames = gameRepo.findAllPlayingGameByPlayerId(user.getUserId());
                if (playingGames != null && !playingGames.isEmpty()) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("You can't change your username and you are in the game.");
                }

                if (!user.getUsername().equalsIgnoreCase(updateUsername.username())
                        && userRepo.existsByUsernameIgnoreCase(updateUsername.username()) == true)
                    return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken");

                user.setUsername(updateUsername.username());
                userRepo.save(user);

                player.setUsernameLastUpdate(new Date());
                playerRepo.save(player);

                return ResponseEntity.status(HttpStatus.OK).body("Username has been updated");
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Bad request");
    }
}
