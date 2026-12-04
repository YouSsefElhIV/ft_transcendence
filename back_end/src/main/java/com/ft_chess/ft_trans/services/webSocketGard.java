package com.ft_chess.ft_trans.services;

import java.util.Date;
import java.util.Map;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;

import com.ft_chess.ft_trans.config.AuthenticationConfig.JwtUtils;
import com.ft_chess.ft_trans.entities.AccountStatus;
import com.ft_chess.ft_trans.entities.Games;
import com.ft_chess.ft_trans.entities.Users;
import com.ft_chess.ft_trans.repositories.AccountStatusRepo;
import com.ft_chess.ft_trans.repositories.GameRepo;
import com.ft_chess.ft_trans.repositories.UserRepo;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class webSocketGard implements ChannelInterceptor {

    private final MyUserDetailsService userDetailsService;
    private final JwtUtils jwt;
    private final UserRepo userRepo;
    private final GameRepo gameRepo;
    private final AccountStatusRepo accountRepo;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor acc = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (acc == null)
            return message;

        Users u = userRepo.findFirstByEmail(acc.getUser().getName());
        if (u == null)
            throw new MessagingException("Unknown user");

        AccountStatus account = accountRepo.getAccountStatusByAccountId(u.getUserId()).orElse(null);
        if (account == null)
            throw new MessagingException("Unknown account");

        if (account.isBanned()) 
            throw new MessagingException("Account is not allowed");
        if (account.getSuspendTime() != null && new Date().before(account.getSuspendTime())) 
            throw new MessagingException("Account is not allowed");


        if (StompCommand.CONNECT.equals(acc.getCommand())) {
            String token = (String) acc.getSessionAttributes().get("accessToken");
            if (token == null || token.isEmpty())
                throw new MessagingException("You need Authorization header in CONNECT command !!!!");
            if (token.startsWith("Bearer "))
                token = token.substring(7);
            if (!jwt.validatToken(token))
                throw new MessagingException("Invalid or expired JWT token!");

            Long userId = jwt.extractUserId(token);
            MyUserDetails user = userDetailsService.loadUserByUserId(userId);
            acc.setUser(new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));

        } else if (StompCommand.SUBSCRIBE.equals(acc.getCommand())) {
            if (acc.getUser() == null)
                throw new MessagingException("You need to be authenticated to subscribe to a topic!");

            String dest = acc.getDestination();
            if (dest == null)
                throw new MessagingException("SUBSCRIBE requires a destination");

            if (dest != null && (dest.contains("*") || dest.contains("?") 
                || dest.contains("{") || dest.contains("}"))) {
                throw new MessagingException("Wildcard subscriptions are forbidden: " + dest);
            }

            if (dest.matches(".*[*?{}].*") || dest.contains("-user"))
                throw new MessagingException("Forbidden destination");
            if (!(dest.startsWith("/private/") || dest.matches("/topic/online(/[^/]+)?") || dest.matches("/topic/game/(rapid|blitz|bullet)/\\d+/(move|status|chat|chat/spectators)")))
                throw new MessagingException("Forbidden destination");

            if (dest.endsWith("/chat/spectators")) {
                String[] p = dest.split("/");
                if (p.length != 7)
                    throw new MessagingException("Invalid spectator-chat destination");
                String gameType = p[3], gameId = p[4];

                Games gameDB = gameRepo.findByGameIdAndType(Long.parseLong(gameId), gameType).orElse(null);
                if (gameDB == null)
                    throw new MessagingException("Game not found");
                if ("PLAYING".equals(gameDB.getStatus()) || "WAITING".equals(gameDB.getStatus())) {
                    long whiteId = gameDB.getWhiteId();
                    long blackId = gameDB.getBlackId();
                    Users me = userRepo.findFirstByEmail(acc.getUser().getName());
                    if (me == null)
                        throw new MessagingException("Unknown user");
                    Long meId = me.getUserId();
                    if (meId.equals(whiteId) || meId.equals(blackId))
                        throw new MessagingException("Players cannot subscribe to chat spectators!");

                }

            }
        } else if (StompCommand.SEND.equals(acc.getCommand()) && (acc.getDestination() == null || !acc.getDestination().startsWith("/app/"))) {
            throw new MessagingException("Forbidden SEND destination");
        }
        return message;
    }
}