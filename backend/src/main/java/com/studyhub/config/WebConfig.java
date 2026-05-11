package com.studyhub.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * WebConfig (com.studyhub.config package – the ONE true WebConfig)
 *
 * Responsibilities:
 *  • Serves uploaded files from the local "uploads/" directory under /uploads/**
 *
 * CORS is intentionally NOT configured here.
 * All CORS rules (allowed origins, methods, headers, credentials) live exclusively
 * in SecurityConfig.corsConfigurationSource() so there is a single source of truth
 * and no risk of the MVC-layer CORS overriding the Security-layer CORS with
 * different settings (e.g. missing allowCredentials).
 *
 * FIX: The duplicate com.studyhub.WebConfig class (root package) that also
 * registered a corsConfigurer() bean WITHOUT allowCredentials(true) has been
 * deleted.  Keeping two competing WebMvcConfigurer/CORS registrations caused:
 *   - Duplicate bean names at startup
 *   - JSESSIONID cookie being blocked because the MVC-level CORS response
 *     did not include Access-Control-Allow-Credentials: true
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path uploadDir  = Paths.get("uploads");
        String absPath  = uploadDir.toFile().getAbsolutePath();

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:" + absPath + "/");
    }
}
