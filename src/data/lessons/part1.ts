import { Lesson } from '../../types/atlas';

export const lessonsPart1: Lesson[] = [
  {
    id: 'filter-chain-architecture',
    number: 1,
    slug: 'filter-chain-architecture',
    title: 'The Big Picture: Servlet Filter Chain Architecture',
    shortTitle: '1. Filter Chain Architecture',
    tagline:
      'How an HTTP request enters Tomcat, crosses the Servlet-to-Spring bridge, and passes through Security filters before ever touching your Controller.',
    difficulty: 'Core Foundation',
    estimatedMinutes: 12,
    interviewWeight: 'Must Know',
    plainEnglish: {
      analogyTitle: 'Airport Security Checkpoints Before the Boarding Gate',
      analogy:
        'Think of your Spring @RestController as the boarding gate inside an airport. Tomcat is the airport terminal entrance. Before any passenger (HTTP request) reaches a boarding gate, they must pass through a line of security checkpoints in a strict order: ID check, baggage scan, customs, and ticket check. If you fail ANY checkpoint, you are turned away immediately—the gate agent (your Controller) never even sees you.',
      coreTakeaway:
        'Spring Security does NOT run inside Spring MVC Controllers or Interceptors. It wraps the entire DispatcherServlet using standard Servlet Filters so requests are authenticated and authorized BEFORE Spring MVC routes them.',
      keyTerms: [
        {
          term: 'Servlet Filter',
          simpleMeaning:
            'A gatekeeper sitting in front of your web app that inspects or blocks requests before Controllers run.',
        },
        {
          term: 'DelegatingFilterProxy',
          simpleMeaning:
            'The bridge between Tomcat (which knows nothing about Spring beans) and the Spring ApplicationContext.',
        },
        {
          term: 'FilterChainProxy',
          simpleMeaning:
            'Spring Security’s traffic controller. It holds one or more SecurityFilterChains and picks the matching one for the URL.',
        },
        {
          term: 'SecurityFilterChain',
          simpleMeaning:
            'Your ordered list of security rules (CORS, CSRF, JWT check, login, authorization) for a set of URLs.',
        },
      ],
    },
    diagrams: [
      {
        id: 'arch-filter-bridge',
        title: 'Click Any Component: Tomcat to Controller Architecture',
        subtitle:
          'Click any node in the diagram to inspect why it exists, its exact Spring class, and common interview traps.',
        mode: 'architecture',
        viewBoxWidth: 960,
        viewBoxHeight: 370,
        legend: [
          { label: 'Client / HTTP', layer: 'client' },
          { label: 'Servlet Container', layer: 'servlet' },
          { label: 'Spring Bridge', layer: 'proxy' },
          { label: 'Security Filters', layer: 'filter' },
          { label: 'Spring MVC', layer: 'app' },
        ],
        nodes: [
          {
            id: 'client',
            label: 'HTTP Client',
            sublabel: 'Browser / Mobile / API',
            x: 24,
            y: 135,
            width: 130,
            height: 76,
            layer: 'client',
            simpleSummary: 'Sends an HTTP request (headers, cookies, JWT, body) to your server.',
            whyItExists: 'The entry point of every API call or web page load.',
            interviewTrap: 'Remember: HTTP is stateless by default; credentials or session IDs must arrive on every request.',
          },
          {
            id: 'tomcat-chain',
            label: 'Servlet Filter Chain',
            sublabel: 'Tomcat / Jetty Container',
            x: 195,
            y: 135,
            width: 155,
            height: 76,
            layer: 'servlet',
            springClass: 'jakarta.servlet.FilterChain',
            simpleSummary:
              'Tomcat’s native pipeline of filters (logging, compression, encoding) that runs before DispatcherServlet.',
            whyItExists:
              'Tomcat is a Servlet container, not a Spring container. It only understands jakarta.servlet.Filter objects.',
            interviewTrap:
              'If you annotate a custom filter with @Component, Tomcat registers it HERE AND Spring Security may register it inside SecurityFilterChain — causing it to run twice!',
          },
          {
            id: 'delegating-proxy',
            label: 'DelegatingFilterProxy',
            sublabel: 'Servlet -> Spring Bridge',
            x: 390,
            y: 135,
            width: 165,
            height: 76,
            layer: 'proxy',
            springClass: 'org.springframework.web.filter.DelegatingFilterProxy',
            badge: 'Bridge',
            simpleSummary:
              'A standard Servlet Filter whose only job is to look up a Spring Bean named "springSecurityFilterChain" and delegate work to it.',
            whyItExists:
              'Servlet containers start before or independently of Spring DI. DelegatingFilterProxy lets a Servlet filter use Spring-injected beans (like UserDetailsService or repositories).',
            interviewTrap:
              'Interviewers love asking: "Why can’t Tomcat just run Spring’s security filters directly?" Answer: Tomcat doesn’t manage Spring dependency injection.',
          },
          {
            id: 'filter-chain-proxy',
            label: 'FilterChainProxy',
            sublabel: 'springSecurityFilterChain',
            x: 595,
            y: 135,
            width: 155,
            height: 76,
            layer: 'proxy',
            springClass: 'org.springframework.security.web.FilterChainProxy',
            badge: 'Router',
            simpleSummary:
              'The actual Spring bean that holds a list of SecurityFilterChain beans and picks the FIRST one whose RequestMatcher matches the incoming URL.',
            whyItExists:
              'Allows multiple isolated security setups in one app (e.g., Chain 1 with Basic Auth for /actuator/**, Chain 2 with JWT for /api/**).',
            interviewTrap:
              'Only ONE SecurityFilterChain executes per request! Order matters (@Order(1) vs @Order(2)).',
          },
          {
            id: 'security-chain-1',
            label: 'SecurityFilterChain #1',
            sublabel: '@Order(1) /api/** (JWT)',
            x: 560,
            y: 25,
            width: 185,
            height: 70,
            layer: 'filter',
            springClass: 'org.springframework.security.web.SecurityFilterChain',
            simpleSummary:
              'An ordered pipeline of ~15 built-in filters: CorsFilter -> CsrfFilter -> JwtFilter -> ExceptionTranslationFilter -> AuthorizationFilter.',
            whyItExists:
              'Each filter does one focused security job. You configure this by returning a SecurityFilterChain @Bean.',
            interviewTrap:
              'In Spring Security 6, WebSecurityConfigurerAdapter is gone. You declare SecurityFilterChain beans instead.',
          },
          {
            id: 'security-chain-2',
            label: 'SecurityFilterChain #2',
            sublabel: '@Order(2) /** (Form/Public)',
            x: 560,
            y: 255,
            width: 185,
            height: 70,
            layer: 'filter',
            springClass: 'org.springframework.security.web.DefaultSecurityFilterChain',
            simpleSummary:
              'A fallback chain that matches remaining URLs if Chain #1 did not match.',
            whyItExists:
              'Cleanly separates API security (stateless, 401 JSON) from Admin/UI security (sessions, login page redirect).',
            interviewTrap:
              'If Chain #1 has no securityMatcher(), it matches EVERY request (/**), so Chain #2 will never be reached!',
          },
          {
            id: 'dispatcher',
            label: 'DispatcherServlet',
            sublabel: 'Controllers & @RestControllerAdvice',
            x: 790,
            y: 135,
            width: 150,
            height: 76,
            layer: 'app',
            springClass: 'org.springframework.web.servlet.DispatcherServlet',
            simpleSummary:
              'Spring MVC’s front controller. Only reached AFTER every filter in the chosen SecurityFilterChain calls chain.doFilter().',
            whyItExists:
              'Routes HTTP requests to your @GetMapping / @PostMapping methods and runs HandlerInterceptors.',
            interviewTrap:
              '@RestControllerAdvice does NOT catch 401/403 errors thrown inside Security filters unless delegated to HandlerExceptionResolver!',
          },
        ],
        edges: [
          { id: 'e1', from: 'client', to: 'tomcat-chain', label: 'HTTP' },
          { id: 'e2', from: 'tomcat-chain', to: 'delegating-proxy', label: 'doFilter()' },
          { id: 'e3', from: 'delegating-proxy', to: 'filter-chain-proxy', label: 'lookup bean' },
          { id: 'e4', from: 'filter-chain-proxy', to: 'security-chain-1', label: 'match /api/**', style: 'dashed' },
          { id: 'e5', from: 'filter-chain-proxy', to: 'security-chain-2', label: 'else /**', style: 'dashed' },
          { id: 'e6', from: 'filter-chain-proxy', to: 'dispatcher', label: 'all filters pass', style: 'success' },
        ],
      },
      {
        id: 'step-filter-chain-order',
        title: 'Step-by-Step: Inside a SecurityFilterChain',
        subtitle:
          'Press Next or Play to watch what each filter inside Spring Security does in exact execution order.',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 270,
        nodes: [
          {
            id: 's-ctx',
            label: '1. SecurityContextHolderFilter',
            sublabel: 'Loads/clears context',
            x: 20,
            y: 85,
            width: 165,
            height: 74,
            layer: 'context',
            simpleSummary: 'Prepares SecurityContext for this request and guarantees cleanup on exit.',
            whyItExists: 'Prevents thread reuse from leaking one user’s identity into the next request.',
          },
          {
            id: 's-cors',
            label: '2. CorsFilter / CsrfFilter',
            sublabel: 'Browser protections',
            x: 215,
            y: 85,
            width: 155,
            height: 74,
            layer: 'filter',
            simpleSummary: 'Handles CORS preflight OPTIONS and validates CSRF tokens on state-changing requests.',
            whyItExists: 'Blocks cross-origin abuse before expensive auth logic runs.',
          },
          {
            id: 's-auth',
            label: '3. Auth Filters',
            sublabel: 'JWT / Login / Basic',
            x: 400,
            y: 85,
            width: 155,
            height: 74,
            layer: 'auth',
            simpleSummary: 'Extracts credentials (JWT header, form login, Basic auth) and authenticates the user.',
            whyItExists: 'Populates SecurityContextHolder with an authenticated Authentication object.',
          },
          {
            id: 's-ex',
            label: '4. ExceptionTranslationFilter',
            sublabel: 'Catches 401 & 403',
            x: 585,
            y: 85,
            width: 170,
            height: 74,
            layer: 'proxy',
            simpleSummary: 'Wraps downstream execution to convert Spring Security exceptions into HTTP 401 or 403.',
            whyItExists: 'Bridges Java security exceptions into HTTP responses via AuthenticationEntryPoint / AccessDeniedHandler.',
          },
          {
            id: 's-authz',
            label: '5. AuthorizationFilter',
            sublabel: 'Checks requestMatchers',
            x: 785,
            y: 85,
            width: 155,
            height: 74,
            layer: 'app',
            simpleSummary: 'Final gatekeeper: verifies roles/authorities against your authorizeHttpRequests rules.',
            whyItExists: 'Denies access with AccessDeniedException if the user lacks permission.',
          },
        ],
        edges: [
          { id: 'se1', from: 's-ctx', to: 's-cors', label: '1' },
          { id: 'se2', from: 's-cors', to: 's-auth', label: '2' },
          { id: 'se3', from: 's-auth', to: 's-ex', label: '3' },
          { id: 'se4', from: 's-ex', to: 's-authz', label: '4' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Context Preparation (and Guaranteed Cleanup)',
            activeNodeIds: ['s-ctx'],
            activeEdgeIds: [],
            plainEnglish:
              'Before checking who you are, Spring clears or loads the SecurityContext for the current worker thread. In stateless JWT apps, it starts completely empty. When the request finishes later, this filter wipes the ThreadLocal clean in a finally block.',
            underTheHood:
              'Spring Security 6 replaced SecurityContextPersistenceFilter with SecurityContextHolderFilter (which defers session writes until explicitly saved).',
            contextSnapshot: [
              { label: 'SecurityContext', value: 'Empty (Anonymous)', tone: 'neutral' },
              { label: 'ThreadLocal', value: 'Initialized for request', tone: 'neutral' },
            ],
          },
          {
            stepNumber: 2,
            title: 'Browser Gatekeepers: CORS & CSRF',
            activeNodeIds: ['s-cors'],
            activeEdgeIds: ['se1'],
            plainEnglish:
              'If a browser sent a preflight OPTIONS request, CorsFilter answers immediately with allowed origins/methods. If it’s a POST/PUT/DELETE with session cookies, CsrfFilter checks for a valid CSRF token.',
            underTheHood:
              'CorsFilter must run BEFORE authentication filters; otherwise browsers get a 401 on preflight OPTIONS (which never carry Authorization headers!).',
            contextSnapshot: [
              { label: 'CORS Preflight', value: 'Allowed if configured', tone: 'neutral' },
              { label: 'CSRF Check', value: 'Disabled for stateless JWT APIs', tone: 'warning' },
            ],
          },
          {
            stepNumber: 3,
            title: 'Authentication: Proving Who You Are',
            activeNodeIds: ['s-auth'],
            activeEdgeIds: ['se2'],
            plainEnglish:
              'Authentication filters look for credentials (like "Authorization: Bearer <jwt>"). If valid, they place your user identity and roles into SecurityContextHolder. If missing, the request simply continues as "anonymous" for now!',
            underTheHood:
              'Notice that missing credentials do NOT immediately return 401 here if the URL might be public (/login or /health). AuthorizationFilter decides later whether anonymous users are allowed.',
            contextSnapshot: [
              { label: 'Authentication', value: 'JwtAuthenticationToken (authenticated=true)', tone: 'authenticated' },
              { label: 'Authorities', value: '[ROLE_USER]', tone: 'authenticated' },
            ],
          },
          {
            stepNumber: 4,
            title: 'Safety Net: ExceptionTranslationFilter',
            activeNodeIds: ['s-ex'],
            activeEdgeIds: ['se3'],
            plainEnglish:
              'This filter doesn’t block anything on the way in. Instead, it wraps the next filter in a try/catch block so if AuthorizationFilter throws an error, it politely returns HTTP 401 or 403.',
            underTheHood:
              'Because it catches exceptions thrown AFTER it in the chain, any custom filter placed BEFORE ExceptionTranslationFilter won’t have its exceptions translated by it!',
            contextSnapshot: [
              { label: 'try/catch', value: 'Listening for Auth/AccessDenied exceptions', tone: 'neutral' },
            ],
          },
          {
            stepNumber: 5,
            title: 'Final Decision: AuthorizationFilter',
            activeNodeIds: ['s-authz'],
            activeEdgeIds: ['se4'],
            plainEnglish:
              'The last security filter checks your rules: e.g. "/api/admin/** requires ROLE_ADMIN". If the user matches, chain.doFilter() finally enters DispatcherServlet and your @RestController!',
            underTheHood:
              'Spring Security 6 replaced FilterSecurityInterceptor with AuthorizationFilter, which uses AuthorizationManager instead of AccessDecisionManager.',
            contextSnapshot: [
              { label: 'Decision', value: 'Granted -> Enter DispatcherServlet', tone: 'authenticated' },
              { label: 'HTTP Status', value: '200 OK (from Controller)', tone: 'authenticated' },
            ],
          },
        ],
      },
    ],
    comparison: {
      title: 'Why Security Uses Servlet Filters Instead of Spring MVC HandlerInterceptors',
      leftHeader: 'Servlet Filter (Spring Security)',
      rightHeader: 'Spring MVC HandlerInterceptor',
      rows: [
        {
          aspect: 'When it runs',
          leftValue: 'BEFORE DispatcherServlet and before controller mapping',
          rightValue: 'INSIDE DispatcherServlet, right before/after controller method',
        },
        {
          aspect: 'Handles static resources & Actuator?',
          leftValue: 'Yes — protects everything entering the app',
          rightValue: 'Can miss non-MVC paths or run after routing overhead',
        },
        {
          aspect: 'Exception handling',
          leftValue: 'Handled by ExceptionTranslationFilter (401/403 EntryPoints)',
          rightValue: 'Handled by @RestControllerAdvice / DispatcherServlet',
        },
      ],
    },
    codeExamples: [
      {
        id: 'modern-chains',
        label: 'Multi-Chain Setup (Spring Security 6.x)',
        badge: 'Best Practice',
        tone: 'good',
        code: `@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    @Order(1) // Evaluated first for /api/** endpoints
    public SecurityFilterChain apiChain(HttpSecurity http, JwtAuthFilter jwtFilter) throws Exception {
        return http
            .securityMatcher("/api/**")
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/public/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    @Bean
    @Order(2) // Fallback chain for everything else
    public SecurityFilterChain webChain(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            .formLogin(Customizer.withDefaults())
            .build();
    }
}`,
        annotations: [
          {
            lines: '5-8',
            title: '@Order(1) + securityMatcher("/api/**")',
            explanation:
              'FilterChainProxy tests chains in @Order sequence and runs ONLY the first matching SecurityFilterChain. Without securityMatcher(), Chain 1 acts as /** and shadows Chain 2.',
          },
          {
            lines: '15',
            title: 'addFilterBefore(..., UsernamePasswordAuthenticationFilter.class)',
            explanation:
              'Spring Security enforces strict filter ordering. Placing your custom filter relative to a known built-in filter guarantees predictable execution.',
          },
          {
            lines: '19-27',
            title: 'Separate Chain for Non-API Paths',
            explanation:
              'Notice you can mix stateless JWT APIs and stateful form login or Actuator endpoints cleanly without complex if/else hacks inside one chain.',
          },
        ],
      },
      {
        id: 'double-filter-bug',
        label: 'Pitfall: Filter Running Twice (@Component)',
        badge: 'Common Bug',
        tone: 'bad',
        code: `// BUG: Adding @Component registers this filter in Tomcat's main filter chain!
// Then addFilterBefore() registers it AGAIN inside Spring Security's FilterChainProxy!
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(...) { ... }
}

// FIX 1: Remove @Component and instantiate inside @Configuration, OR
// FIX 2: Keep @Component (for DI) and disable Tomcat auto-registration:
@Bean
public FilterRegistrationBean<JwtAuthFilter> disableServletAutoReg(JwtAuthFilter filter) {
    FilterRegistrationBean<JwtAuthFilter> reg = new FilterRegistrationBean<>(filter);
    reg.setEnabled(false); // Only run inside SecurityFilterChain, NOT twice!
    return reg;
}`,
        annotations: [
          {
            lines: '3-6',
            title: 'Why does @Component cause trouble?',
            explanation:
              'Spring Boot automatically registers every @Bean or @Component implementing jakarta.servlet.Filter directly into Tomcat’s outer FilterChain—even for URLs ignored by a specific SecurityFilterChain.',
          },
          {
            lines: '11-16',
            title: 'FilterRegistrationBean.setEnabled(false)',
            explanation:
              'This tells Spring Boot: "Keep this as a Spring bean so it gets dependencies injected, but do NOT attach it to Tomcat directly; FilterChainProxy will invoke it."',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: 'Custom Filter Runs Twice (or Even on Permitted Paths)',
        symptom: 'Your JWT filter logs run even on /actuator/health or executes twice per request.',
        rootCause:
          'You annotated the filter with @Component, so Spring Boot registered it in the global Servlet FilterChain in addition to you adding it to HttpSecurity.',
        fix: 'Either remove @Component and construct it in @Configuration, or add a FilterRegistrationBean with setEnabled(false).',
      },
      {
        title: '@RestControllerAdvice Not Catching Security 401/403 Errors',
        symptom: 'Unauthorized calls return Spring Security’s empty default 401/403 instead of your custom JSON error payload.',
        rootCause:
          'Security filters run BEFORE DispatcherServlet, so MVC’s @RestControllerAdvice never sees exceptions thrown inside the filter chain.',
        fix: 'Configure custom AuthenticationEntryPoint (for 401) and AccessDeniedHandler (for 403) on http.exceptionHandling(), or delegate to HandlerExceptionResolver.',
      },
    ],
    quiz: {
      id: 'q-filter-1',
      prompt:
        'You have two SecurityFilterChain beans: Chain A (@Order(1)) has no securityMatcher(), and Chain B (@Order(2)) has securityMatcher("/admin/**"). A request arrives for /admin/users. What happens?',
      options: [
        'Chain B runs because /admin/** is a more specific URL pattern.',
        'Both Chain A and Chain B run sequentially.',
        'Only Chain A runs, because it has @Order(1) and defaults to matching /** (all URLs).',
        'Spring Boot throws a startup exception for overlapping chains.',
      ],
      correctIndex: 2,
      explanation:
        'FilterChainProxy evaluates SecurityFilterChains in @Order sequence and executes only the FIRST match. A chain without securityMatcher() matches every request (/**), shadowing Chain B completely.',
    },
    interviewQuestions: [
      {
        id: 'iq-1',
        question: 'Explain the roles of DelegatingFilterProxy, FilterChainProxy, and SecurityFilterChain.',
        difficulty: 'Mid',
        frequency: 'Very High',
        plainEnglishAnswer:
          'Tomcat only knows about standard Servlet Filters, not Spring beans. DelegatingFilterProxy is a standard Servlet Filter that acts as a bridge: it delegates incoming requests to a Spring bean named springSecurityFilterChain, which is FilterChainProxy. FilterChainProxy holds all your SecurityFilterChain beans and picks the first matching chain for the request URL.',
        seniorDepth:
          'Mention that FilterChainProxy also provides firewall protection (StrictHttpFirewall against path traversal/CRLF), ensures SecurityContext cleanup via SecurityContextHolderFilter, and enables multiple isolated chains via @Order + securityMatcher().',
        followUpTrap:
          'Follow-up: "What happens if a request matches none of your SecurityFilterChains?" -> FilterChainProxy skips security filters and passes the request straight to DispatcherServlet unprotected! Always ensure a fallback catch-all chain exists.',
      },
      {
        id: 'iq-2',
        question: 'Why does Spring Boot sometimes execute a custom Security Filter twice, and how do you prevent it?',
        difficulty: 'Senior',
        frequency: 'Very High',
        plainEnglishAnswer:
          'If a custom filter is marked with @Component or exposed as a @Bean, Spring Boot auto-registers every Filter bean into the Servlet container’s main filter chain. If you also pass it to http.addFilterBefore(), it runs once inside SecurityFilterChain and again in Tomcat’s outer chain.',
        seniorDepth:
          'Even worse, OncePerRequestFilter only prevents running twice if the filter uses the same request attribute check—Wait: OncePerRequestFilter actually skips its second run in the same request dispatch, EXCEPT if the URL didn’t match your SecurityFilterChain, Tomcat’s outer registration STILL runs it on ignored paths! Fix cleanly using FilterRegistrationBean.setEnabled(false) or avoiding @Component on the filter.',
        followUpTrap:
          'Follow-up: "Why not just use web.ignoring()?" -> Spring Security 6 discourages WebSecurityCustomizer ignoring() because it bypasses security headers and firewall protections; prefer permitAll() inside HttpSecurity.',
      },
    ],
  },
  {
    id: 'authentication-anatomy',
    number: 2,
    slug: 'authentication-anatomy',
    title: 'Authentication Anatomy & Credential Verification',
    shortTitle: '2. Authentication Anatomy',
    tagline:
      'How Spring turns raw credentials (username/password, API key, token) into a verified Authentication object using ProviderManager and UserDetailsService.',
    difficulty: 'Core Foundation',
    estimatedMinutes: 14,
    interviewWeight: 'Must Know',
    plainEnglish: {
      analogyTitle: 'Hotel Front Desk Check-in',
      analogy:
        'Imagine checking into a hotel. You hand your passport and booking code (unauthenticated Authentication token) to the receptionist (AuthenticationFilter). The receptionist doesn’t verify passports themselves—they hand it to the Head of Verification (AuthenticationManager / ProviderManager), who picks the right specialist (AuthenticationProvider: one checks passports, another checks corporate badges). That specialist checks the guest registry (UserDetailsService) and verifies your secret PIN (PasswordEncoder). If valid, you get an activated keycard (authenticated Authentication object).',
      coreTakeaway:
        'Spring Security separates "extracting credentials from HTTP" (Filter) from "verifying credentials" (AuthenticationManager -> AuthenticationProvider). That’s why the exact same verification logic works for HTTP forms, Basic Auth, gRPC, or WebSockets.',
      keyTerms: [
        {
          term: 'Authentication',
          simpleMeaning:
            'The envelope carrying BOTH the request ("I claim to be Alice with password X") and later the proof ("Verified: Alice, roles: ADMIN").',
        },
        {
          term: 'AuthenticationManager',
          simpleMeaning:
            'A single-method interface (authenticate()) that takes an unverified Authentication and returns a verified one or throws an exception.',
        },
        {
          term: 'ProviderManager',
          simpleMeaning:
            'The default AuthenticationManager that loops through a list of AuthenticationProviders until one supports the token type.',
        },
        {
          term: 'AuthenticationProvider',
          simpleMeaning:
            'The specialist that actually checks one credential type (e.g., DaoAuthenticationProvider checks username + password).',
        },
        {
          term: 'UserDetailsService',
          simpleMeaning:
            'Your database adapter: given a username, load the stored UserDetails (hashed password + roles + locked/enabled flags).',
        },
      ],
    },
    diagrams: [
      {
        id: 'arch-auth-engine',
        title: 'Interactive Architecture: Inside the Authentication Engine',
        subtitle: 'Click each component to understand how credentials are verified without tight coupling.',
        mode: 'architecture',
        viewBoxWidth: 960,
        viewBoxHeight: 350,
        legend: [
          { label: 'HTTP Filter', layer: 'filter' },
          { label: 'Core Auth Engine', layer: 'auth' },
          { label: 'Data & Crypto', layer: 'app' },
          { label: 'Session / Context', layer: 'context' },
        ],
        nodes: [
          {
            id: 'auth-filter',
            label: 'AuthenticationFilter',
            sublabel: 'e.g. UsernamePassword / Login',
            x: 24,
            y: 135,
            width: 175,
            height: 76,
            layer: 'filter',
            springClass: 'UsernamePasswordAuthenticationFilter',
            simpleSummary:
              'Reads HTTP request (JSON body, form data, or header) and creates an unauthenticated Authentication object.',
            whyItExists:
              'Only this layer touches HttpServletRequest. Keeps HTTP parsing separate from business auth logic.',
            interviewTrap:
              'For REST JSON logins (/api/auth/login), developers often inject AuthenticationManager directly in an AuthController instead of using UsernamePasswordAuthenticationFilter.',
          },
          {
            id: 'auth-manager',
            label: 'ProviderManager',
            sublabel: 'implements AuthenticationManager',
            x: 245,
            y: 135,
            width: 180,
            height: 76,
            layer: 'auth',
            springClass: 'org.springframework.security.authentication.ProviderManager',
            badge: 'Dispatcher',
            simpleSummary:
              'Loops over configured AuthenticationProviders, asking provider.supports(token.getClass()) to find who can verify it.',
            whyItExists:
              'Allows one app to support passwords, JWTs, API keys, and LDAP simultaneously.',
            interviewTrap:
              'ProviderManager can have a parent AuthenticationManager. If none of its providers support the token, it delegates to the parent.',
          },
          {
            id: 'dao-provider',
            label: 'DaoAuthenticationProvider',
            sublabel: 'Checks username + password',
            x: 475,
            y: 50,
            width: 200,
            height: 74,
            layer: 'auth',
            springClass: 'org.springframework.security.authentication.dao.DaoAuthenticationProvider',
            simpleSummary:
              'Calls UserDetailsService to fetch stored user, checks account flags (locked/expired), and compares hashes using PasswordEncoder.',
            whyItExists:
              'Standardizes password login and protects against timing attacks (even when user is not found!).',
            interviewTrap:
              'By default, DaoAuthenticationProvider converts UsernameNotFoundException into BadCredentialsException (hideUserNotFoundExceptions=true) so attackers cannot enumerate valid usernames!',
          },
          {
            id: 'custom-provider',
            label: 'Jwt / Custom Provider',
            sublabel: 'e.g. JwtAuthenticationProvider',
            x: 475,
            y: 225,
            width: 200,
            height: 74,
            layer: 'auth',
            springClass: 'AuthenticationProvider',
            simpleSummary:
              'Handles other token types (e.g., OAuth2 Bearer JWTs or custom API key headers).',
            whyItExists:
              'Extensible plug-in point when authentication is not a database password check.',
          },
          {
            id: 'uds',
            label: 'UserDetailsService',
            sublabel: 'loadUserByUsername()',
            x: 730,
            y: 25,
            width: 195,
            height: 68,
            layer: 'app',
            springClass: 'org.springframework.security.core.userdetails.UserDetailsService',
            simpleSummary:
              'Single method interface that loads your user from PostgreSQL / Redis / LDAP and returns a Spring UserDetails object.',
            whyItExists:
              'Decouples Spring Security from your JPA UserEntity schema.',
            interviewTrap:
              'Never return null from loadUserByUsername(); you MUST throw UsernameNotFoundException.',
          },
          {
            id: 'encoder',
            label: 'PasswordEncoder',
            sublabel: 'BCrypt / Argon2',
            x: 730,
            y: 120,
            width: 195,
            height: 68,
            layer: 'app',
            springClass: 'org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder',
            simpleSummary:
              'One-way adaptive hashing with automatic per-user random salt. Never stores plain-text passwords.',
            whyItExists:
              'Protects user passwords even if your database is leaked.',
            interviewTrap:
              'DelegatingPasswordEncoder prefixes hashes like {bcrypt}$2a$10$... so you can seamlessly migrate from BCrypt to Argon2 without breaking existing users!',
          },
          {
            id: 'sec-ctx',
            label: 'SecurityContextHolder',
            sublabel: 'Stores verified Authentication',
            x: 730,
            y: 225,
            width: 195,
            height: 74,
            layer: 'context',
            springClass: 'SecurityContextHolder',
            simpleSummary:
              'Once AuthenticationManager returns a verified Authentication (isAuthenticated() == true), the caller stores it here.',
            whyItExists:
              'Makes current user identity available anywhere in the request thread.',
          },
        ],
        edges: [
          { id: 'a1', from: 'auth-filter', to: 'auth-manager', label: 'unauthenticated token' },
          { id: 'a2', from: 'auth-manager', to: 'dao-provider', label: 'supports()' },
          { id: 'a3', from: 'auth-manager', to: 'custom-provider', label: 'or supports()', style: 'dashed' },
          { id: 'a4', from: 'dao-provider', to: 'uds', label: 'fetch user' },
          { id: 'a5', from: 'dao-provider', to: 'encoder', label: 'matches()' },
          { id: 'a6', from: 'dao-provider', to: 'sec-ctx', label: 'verified token', style: 'success' },
        ],
      },
      {
        id: 'step-login-flow',
        title: 'Step-by-Step: Tracing a POST /api/auth/login Request',
        subtitle: 'Follow the exact object transformation from raw JSON credentials to a verified Authentication.',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 240,
        nodes: [
          {
            id: 'l1',
            label: '1. AuthController',
            sublabel: 'Receives {email, password}',
            x: 20,
            y: 75,
            width: 160,
            height: 76,
            layer: 'client',
            simpleSummary: 'Wraps raw credentials in UsernamePasswordAuthenticationToken.',
            whyItExists: 'Entry point for REST login.',
          },
          {
            id: 'l2',
            label: '2. AuthenticationManager',
            sublabel: 'Delegates to Provider',
            x: 215,
            y: 75,
            width: 170,
            height: 76,
            layer: 'auth',
            simpleSummary: 'Finds DaoAuthenticationProvider.',
            whyItExists: 'Routes token by Java class type.',
          },
          {
            id: 'l3',
            label: '3. UserDetailsService',
            sublabel: 'SELECT * FROM users',
            x: 415,
            y: 75,
            width: 165,
            height: 76,
            layer: 'app',
            simpleSummary: 'Loads hashed password and roles from DB.',
            whyItExists: 'Fetches source of truth.',
          },
          {
            id: 'l4',
            label: '4. PasswordEncoder',
            sublabel: 'BCrypt.matches(raw, hash)',
            x: 610,
            y: 75,
            width: 160,
            height: 76,
            layer: 'auth',
            simpleSummary: 'Verifies password without decrypting.',
            whyItExists: 'Cryptographic verification.',
          },
          {
            id: 'l5',
            label: '5. Authenticated Token',
            sublabel: 'Erases password & sets roles',
            x: 800,
            y: 75,
            width: 145,
            height: 76,
            layer: 'success',
            simpleSummary: 'Returns verified Authentication (credentials=null).',
            whyItExists: 'Safe to store or issue JWT.',
          },
        ],
        edges: [
          { id: 'le1', from: 'l1', to: 'l2', label: 'token' },
          { id: 'le2', from: 'l2', to: 'l3', label: 'lookup' },
          { id: 'le3', from: 'l3', to: 'l4', label: 'hash' },
          { id: 'le4', from: 'l4', to: 'l5', label: 'valid', style: 'success' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Create Unauthenticated Token',
            activeNodeIds: ['l1'],
            activeEdgeIds: [],
            plainEnglish:
              'Your login controller takes the email and password from the JSON body and creates UsernamePasswordAuthenticationToken.unauthenticated(email, password). Right now, isAuthenticated() is false.',
            underTheHood:
              'Notice the two-argument constructor sets authenticated=false. Only the 3-argument constructor (with authorities) sets authenticated=true.',
            contextSnapshot: [
              { label: 'Principal', value: '"alice@acme.io"', tone: 'neutral' },
              { label: 'Authenticated', value: 'false', tone: 'warning' },
            ],
          },
          {
            stepNumber: 2,
            title: 'ProviderManager Picks the Specialist',
            activeNodeIds: ['l2'],
            activeEdgeIds: ['le1'],
            plainEnglish:
              'authManager.authenticate(token) passes the token to ProviderManager, which checks each registered AuthenticationProvider until DaoAuthenticationProvider says "Yes, I support UsernamePasswordAuthenticationToken!"',
            underTheHood:
              'Spring Boot auto-configures a DaoAuthenticationProvider whenever you expose a UserDetailsService bean and a PasswordEncoder bean.',
            contextSnapshot: [
              { label: 'Selected Provider', value: 'DaoAuthenticationProvider', tone: 'neutral' },
            ],
          },
          {
            stepNumber: 3,
            title: 'Load Stored User from Database',
            activeNodeIds: ['l3'],
            activeEdgeIds: ['le2'],
            plainEnglish:
              'DaoAuthenticationProvider calls your UserDetailsService.loadUserByUsername("alice@acme.io"). Your service queries PostgreSQL and returns the UserDetails with the BCrypt hash and roles.',
            underTheHood:
              'Pre-authentication checks run immediately: isAccountNonLocked(), isEnabled(), isAccountNonExpired(). If locked, LockedException is thrown before hashing.',
            contextSnapshot: [
              { label: 'DB Hash', value: '{bcrypt}$2a$10$N9qo8uLO...', tone: 'neutral' },
              { label: 'Authorities', value: '[ROLE_USER, ORDER_WRITE]', tone: 'neutral' },
            ],
          },
          {
            stepNumber: 4,
            title: 'Constant-Time Password Check',
            activeNodeIds: ['l4'],
            activeEdgeIds: ['le3'],
            plainEnglish:
              'PasswordEncoder.matches(rawPassword, storedHash) extracts the salt from the stored BCrypt string, hashes the incoming password, and compares them securely.',
            underTheHood:
              'If the user was NOT found in step 3, DaoAuthenticationProvider runs a dummy BCrypt hash check anyway to neutralize timing side-channel attacks!',
            contextSnapshot: [
              { label: 'BCrypt Check', value: 'MATCH (took ~85ms intentionally)', tone: 'authenticated' },
            ],
          },
          {
            stepNumber: 5,
            title: 'Erase Credentials & Issue Verified Token',
            activeNodeIds: ['l5'],
            activeEdgeIds: ['le4'],
            plainEnglish:
              'Authentication succeeds! ProviderManager calls eraseCredentials() so the raw password is wiped from memory, sets authenticated=true, and returns the completed Authentication object so you can sign a JWT or start a session.',
            underTheHood:
              'Never store raw passwords in Authentication.getCredentials() after login. ProviderManager automatically nulls it out via CredentialsContainer.',
            contextSnapshot: [
              { label: 'Authenticated', value: 'true', tone: 'authenticated' },
              { label: 'Credentials', value: 'null (erased)', tone: 'authenticated' },
            ],
          },
        ],
      },
    ],
    codeExamples: [
      {
        id: 'auth-manager-bean',
        label: 'Exposing AuthenticationManager in Boot 3',
        badge: 'Modern Security 6',
        tone: 'good',
        code: `@Configuration
public class AuthBeansConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        // Supports {bcrypt}, {argon2}, etc. for future-proof algorithm upgrades
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        // Reuses Spring Boot's auto-configured ProviderManager + DaoAuthenticationProvider
        return config.getAuthenticationManager();
    }
}

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authManager;
    private final JwtService jwtService;

    @PostMapping("/login")
    public TokenResponse login(@RequestBody LoginRequest req) {
        Authentication auth = authManager.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(req.email(), req.password())
        );
        return new TokenResponse(jwtService.issueToken(auth));
    }
}`,
        annotations: [
          {
            lines: '5-8',
            title: 'DelegatingPasswordEncoder',
            explanation:
              'Stores hashes with a prefix like {bcrypt} or {argon2}. When you upgrade hashing algorithms later, old users still log in and can be transparently re-hashed.',
          },
          {
            lines: '11-15',
            title: 'AuthenticationConfiguration.getAuthenticationManager()',
            explanation:
              'In Spring Security 6, you don’t override authenticationManagerBean(). Inject AuthenticationConfiguration and expose the auto-wired manager.',
          },
          {
            lines: '25-27',
            title: 'UsernamePasswordAuthenticationToken.unauthenticated()',
            explanation:
              'Clean factory method added in Spring Security 5.8/6. Makes intent explicit and triggers DaoAuthenticationProvider cleanly.',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: 'User Enumeration via Custom UsernameNotFoundException Handling',
        symptom: 'Attackers can probe /login to discover which emails exist in your database.',
        rootCause:
          'If you bypass DaoAuthenticationProvider or set hideUserNotFoundExceptions=false, missing users fail instantly (1ms) with a distinct error instead of matching BCrypt timing (~80ms).',
        fix: 'Keep DaoAuthenticationProvider’s default hideUserNotFoundExceptions=true and return a generic "Invalid email or password" 401 response.',
      },
      {
        title: 'Circular Dependency When Injecting SecurityFilterChain or PasswordEncoder',
        symptom: 'BeanCurrentlyInCreationException on startup.',
        rootCause:
          'Putting PasswordEncoder or UserDetailsService inside a class that injects HttpSecurity / AuthenticationManager directly.',
        fix: 'Keep PasswordEncoder and UserDetailsService in a separate @Configuration class or avoid cyclic constructor injection.',
      },
    ],
    quiz: {
      id: 'q-auth-2',
      prompt:
        'Why does DaoAuthenticationProvider run a dummy password hash calculation even when UserDetailsService throws UsernameNotFoundException?',
      options: [
        'To warm up the JVM JIT compiler for BCrypt.',
        'To prevent timing side-channel attacks that reveal whether a username exists.',
        'Because BCryptPasswordEncoder requires a non-null hash to clear ThreadLocal state.',
        'So that Spring Boot Actuator metrics record consistent latency.',
      ],
      correctIndex: 1,
      explanation:
        'BCrypt deliberately takes ~50–100ms. If a missing user failed in 1ms while a wrong password took 80ms, an attacker could measure response times to enumerate valid accounts.',
    },
    interviewQuestions: [
      {
        id: 'iq-3',
        question: 'Walk me through what happens when authenticationManager.authenticate() is called.',
        difficulty: 'Mid',
        frequency: 'Very High',
        plainEnglishAnswer:
          'ProviderManager iterates through its list of AuthenticationProviders and calls supports() to find one that handles the incoming token type. For username/password, DaoAuthenticationProvider calls UserDetailsService.loadUserByUsername(), validates account flags (locked/enabled), checks the password with PasswordEncoder.matches(), erases credentials, and returns an authenticated Authentication object.',
        seniorDepth:
          'Highlight hideUserNotFoundExceptions=true, timing-attack mitigation via userNotFoundEncodedPassword, and how multiple providers (e.g., JWT + DAO + API Key) coexist inside ProviderManager.',
        followUpTrap:
          'Follow-up: "Does AuthenticationManager automatically save the user into SecurityContextHolder?" -> NO! The caller (e.g., UsernamePasswordAuthenticationFilter or your JwtAuthFilter) is responsible for calling SecurityContextHolder.getContext().setAuthentication(auth).',
      },
      {
        id: 'iq-4',
        question: 'Why does Spring Security recommend DelegatingPasswordEncoder over raw BCryptPasswordEncoder?',
        difficulty: 'Senior',
        frequency: 'High',
        plainEnglishAnswer:
          'DelegatingPasswordEncoder prefixes each stored hash with an algorithm ID like {bcrypt} or {argon2}. That lets you migrate existing users to a stronger hashing algorithm over time without invalidating old passwords.',
        seniorDepth:
          'Mention UserDetailsPasswordService: when a user logs in with an older {bcrypt} hash, Spring Security can automatically call updatePassword() to upgrade their stored hash to {argon2} in place!',
        followUpTrap:
          'Follow-up: "What happens if your DB stores raw BCrypt hashes without {bcrypt} prefix?" -> DelegatingPasswordEncoder throws "There is no PasswordEncoder mapped for the id null".',
      },
    ],
  },
  {
    id: 'security-context-threadlocal',
    number: 3,
    slug: 'security-context-threadlocal',
    title: 'SecurityContextHolder & ThreadLocal Concurrency Traps',
    shortTitle: '3. SecurityContext & Threads',
    tagline:
      'How Spring stores "who is logged in" per thread—and why @Async, CompletableFuture, and reactive/parallel streams lose authentication.',
    difficulty: 'Production Critical',
    estimatedMinutes: 13,
    interviewWeight: 'High Yield',
    plainEnglish: {
      analogyTitle: 'A Sticky Note Taped to One Specific Teller’s Desk',
      analogy:
        'Imagine a bank where every customer request is handled by one teller (a Tomcat worker thread). When you verify your ID at the door, the guard sticks a note with your name onto THAT teller’s desk (ThreadLocal). Anywhere that teller walks—Controller, Service, Repository—they can glance at their desk note (SecurityContextHolder.getContext()) to know who you are. BUT if that teller hands part of your task to a back-office helper (@Async or CompletableFuture), that helper sits at a DIFFERENT desk with NO sticky note!',
      coreTakeaway:
        'By default, SecurityContextHolder uses MODE_THREADLOCAL. It works magically across Controller -> Service -> Repository on the same thread, but silently becomes NULL whenever work hops to another thread.',
      keyTerms: [
        {
          term: 'SecurityContextHolder',
          simpleMeaning:
            'A static helper class holding the SecurityContext (which holds the Authentication) for the currently executing thread.',
        },
        {
          term: 'MODE_THREADLOCAL',
          simpleMeaning:
            'Default storage strategy: each OS/virtual thread has its own isolated SecurityContext slot.',
        },
        {
          term: 'DelegatingSecurityContextAsyncTaskExecutor',
          simpleMeaning:
            'A wrapper around Spring’s thread pool that copies the caller’s SecurityContext onto the @Async worker thread and cleans it up afterward.',
        },
        {
          term: 'Thread Pool Leakage',
          simpleMeaning:
            'A severe security bug where Thread A finishes a request without clearing ThreadLocal, so the next user on that recycled thread inherits User A’s identity!',
        },
      ],
    },
    diagrams: [
      {
        id: 'arch-threadlocal-trap',
        title: 'Click Nodes: Why @Async & Thread Pools Lose SecurityContext',
        subtitle:
          'Compare the normal synchronous request path with what happens when you spawn an @Async or CompletableFuture task.',
        mode: 'architecture',
        viewBoxWidth: 960,
        viewBoxHeight: 350,
        legend: [
          { label: 'Tomcat Thread (Has Context)', layer: 'context' },
          { label: 'App Layers', layer: 'app' },
          { label: 'Broken Async Thread', layer: 'danger' },
          { label: 'Fixed Wrapper', layer: 'success' },
        ],
        nodes: [
          {
            id: 't-filter',
            label: 'JwtFilter (http-nio-8080-1)',
            sublabel: 'Sets SecurityContextHolder',
            x: 24,
            y: 120,
            width: 190,
            height: 76,
            layer: 'context',
            springClass: 'SecurityContextHolder.setContext(ctx)',
            simpleSummary:
              'Stores Alice’s Authentication in ThreadLocal bound specifically to thread http-nio-8080-1.',
            whyItExists: 'Avoids passing Principal/User parameters through 10 layers of service methods.',
          },
          {
            id: 't-ctrl',
            label: 'OrderController',
            sublabel: 'Same thread (http-nio-8080-1)',
            x: 260,
            y: 120,
            width: 170,
            height: 76,
            layer: 'app',
            simpleSummary: 'Calls OrderService. Reads SecurityContextHolder -> Alice!',
            whyItExists: 'Synchronous calls stay on the same thread.',
          },
          {
            id: 't-svc',
            label: 'AuditService (Sync)',
            sublabel: 'Same thread -> Sees Alice',
            x: 480,
            y: 35,
            width: 195,
            height: 72,
            layer: 'app',
            simpleSummary: 'SecurityContextHolder.getContext().getAuthentication() returns Alice.',
            whyItExists: 'Works automatically for synchronous calls.',
          },
          {
            id: 't-async-broken',
            label: '@Async / CompletableFuture',
            sublabel: 'Thread: task-1 -> NULL!',
            x: 480,
            y: 225,
            width: 205,
            height: 76,
            layer: 'danger',
            badge: 'Trap!',
            simpleSummary:
              'Runs on a different thread (task-1). SecurityContextHolder.getContext().getAuthentication() returns NULL!',
            whyItExists: 'Standard Java Executors know nothing about Spring’s ThreadLocal.',
            interviewTrap:
              'Calling a @PreAuthorize service inside an un-wrapped @Async method throws AuthenticationCredentialsNotFoundException!',
          },
          {
            id: 't-async-fixed',
            label: 'DelegatingSecurityContextExecutor',
            sublabel: 'Copies context -> task-1 -> Clears!',
            x: 735,
            y: 225,
            width: 205,
            height: 76,
            layer: 'success',
            springClass: 'DelegatingSecurityContextAsyncTaskExecutor',
            badge: 'Fix',
            simpleSummary:
              'Snapshots caller’s SecurityContext before submitting task, attaches it to task-1, runs task, then clears task-1 in finally.',
            whyItExists:
              'Safe propagation across thread pools without leaking identity to future pool tasks.',
            interviewTrap:
              'NEVER use MODE_INHERITABLETHREADLOCAL with thread pools! Pooled threads are only created once, so inherited contexts become stale or leak across users!',
          },
          {
            id: 't-cleanup',
            label: 'SecurityContextHolderFilter',
            sublabel: 'finally { clearContext() }',
            x: 735,
            y: 35,
            width: 205,
            height: 72,
            layer: 'context',
            springClass: 'SecurityContextHolderFilter',
            simpleSummary:
              'Guaranteed cleanup when HTTP request finishes so http-nio-8080-1 returns clean to Tomcat’s pool.',
            whyItExists: 'Prevents cross-user identity leakage on thread reuse.',
          },
        ],
        edges: [
          { id: 'te1', from: 't-filter', to: 't-ctrl', label: 'same thread' },
          { id: 'te2', from: 't-ctrl', to: 't-svc', label: 'sync call', style: 'success' },
          { id: 'te3', from: 't-svc', to: 't-cleanup', label: 'request ends' },
          { id: 'te4', from: 't-ctrl', to: 't-async-broken', label: 'thread hop (lost!)', style: 'danger' },
          { id: 'te5', from: 't-async-broken', to: 't-async-fixed', label: 'wrap Executor', style: 'success' },
        ],
      },
      {
        id: 'step-context-lifecycle',
        title: 'Step-by-Step: Why SecurityContextHolder.createEmptyContext() Matters',
        subtitle: 'See why Spring docs warn against mutating getContext() directly and how SecurityContextHolderFilter cleans up.',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 230,
        nodes: [
          {
            id: 'c1',
            label: '1. Create Empty Context',
            sublabel: 'createEmptyContext()',
            x: 25,
            y: 75,
            width: 195,
            height: 74,
            layer: 'context',
            simpleSummary: 'Creates a fresh SecurityContext instance.',
            whyItExists: 'Prevents race conditions if threads share a context object.',
          },
          {
            id: 'c2',
            label: '2. Attach Authentication',
            sublabel: 'ctx.setAuthentication(auth)',
            x: 265,
            y: 75,
            width: 195,
            height: 74,
            layer: 'auth',
            simpleSummary: 'Binds verified user to the new context.',
            whyItExists: 'Atomic assignment.',
          },
          {
            id: 'c3',
            label: '3. Bind to ThreadLocal',
            sublabel: 'Holder.setContext(ctx)',
            x: 505,
            y: 75,
            width: 195,
            height: 74,
            layer: 'app',
            simpleSummary: 'Makes identity available to Controller & Services.',
            whyItExists: 'Thread-scoped lookup.',
          },
          {
            id: 'c4',
            label: '4. Request Exit Cleanup',
            sublabel: 'finally { clearContext() }',
            x: 745,
            y: 75,
            width: 195,
            height: 74,
            layer: 'success',
            simpleSummary: 'Removes ThreadLocal reference when response finishes.',
            whyItExists: 'Prevents memory leaks and user bleed.',
          },
        ],
        edges: [
          { id: 'ce1', from: 'c1', to: 'c2', label: 'populate' },
          { id: 'ce2', from: 'c2', to: 'c3', label: 'bind' },
          { id: 'ce3', from: 'c3', to: 'c4', label: 'response sent', style: 'success' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Allocate a Fresh Context (Never Mutate Shared State)',
            activeNodeIds: ['c1'],
            activeEdgeIds: [],
            plainEnglish:
              'Always call SecurityContextHolder.createEmptyContext() instead of SecurityContextHolder.getContext().setAuthentication(auth).',
            underTheHood:
              'If multiple threads ever hold a reference to the same SecurityContext object (e.g., async delegation), mutating getContext() directly causes nasty concurrency race conditions.',
            contextSnapshot: [{ label: 'New Object', value: 'SecurityContextImpl@7f3a', tone: 'neutral' }],
          },
          {
            stepNumber: 2,
            title: 'Set Verified Authentication',
            activeNodeIds: ['c2'],
            activeEdgeIds: ['ce1'],
            plainEnglish: 'Put the verified Authentication token into the brand-new SecurityContext.',
            underTheHood: 'SecurityContext is just a tiny wrapper holding one Authentication reference.',
            contextSnapshot: [{ label: 'Auth', value: 'Username: alice, Roles: [USER]', tone: 'authenticated' }],
          },
          {
            stepNumber: 3,
            title: 'Bind to Current Thread & Serve Request',
            activeNodeIds: ['c3'],
            activeEdgeIds: ['ce2'],
            plainEnglish:
              'SecurityContextHolder.setContext(ctx) stores it in the ThreadLocal. Controllers can use @AuthenticationPrincipal or SecurityContextHolder.getContext().',
            underTheHood:
              'In Java 21+ Virtual Threads (spring.threads.virtual.enabled=true), ThreadLocal still works per virtual thread, though avoiding giant objects in ThreadLocals keeps memory lean.',
            contextSnapshot: [{ label: 'Visibility', value: 'Controller + Service + JPA Auditing', tone: 'authenticated' }],
          },
          {
            stepNumber: 4,
            title: 'Guaranteed Cleanup in finally Block',
            activeNodeIds: ['c4'],
            activeEdgeIds: ['ce3'],
            plainEnglish:
              'Whether your controller returns 200 OK or throws a RuntimeException, SecurityContextHolderFilter calls clearContext() in its finally block.',
            underTheHood:
              'If you manually spawn threads or write a filter OUTSIDE FilterChainProxy, YOU must clear SecurityContextHolder in a finally block yourself!',
            contextSnapshot: [{ label: 'ThreadLocal', value: 'Cleared -> Safe for next request', tone: 'neutral' }],
          },
        ],
      },
    ],
    codeExamples: [
      {
        id: 'async-propagation',
        label: 'Propagating SecurityContext to @Async & CompletableFuture',
        badge: 'Production Pattern',
        tone: 'good',
        code: `@Configuration
@EnableAsync
public class AsyncSecurityConfig {

    @Bean(name = "taskExecutor")
    public Executor securityAwareExecutor() {
        ThreadPoolTaskExecutor pool = new ThreadPoolTaskExecutor();
        pool.setCorePoolSize(8);
        pool.setMaxPoolSize(32);
        pool.setThreadNamePrefix("sec-async-");
        pool.initialize();

        // Copies SecurityContext from caller thread -> worker thread, and clears it in finally!
        return new DelegatingSecurityContextAsyncTaskExecutor(pool);
    }
}

// For ad-hoc CompletableFuture chains:
Executor wrapped = new DelegatingSecurityContextExecutor(Executors.newVirtualThreadPerTaskExecutor());
CompletableFuture.supplyAsync(() -> auditRepo.saveForCurrentUser(), wrapped);`,
        annotations: [
          {
            lines: '14',
            title: 'DelegatingSecurityContextAsyncTaskExecutor',
            explanation:
              'Wraps each submitted Runnable/Callable with the caller’s SecurityContext and automatically calls clearContext() when the task finishes.',
          },
          {
            lines: '19-20',
            title: 'Works with Java 21 Virtual Threads too',
            explanation:
              'Wrapping a VirtualThreadPerTaskExecutor with DelegatingSecurityContextExecutor preserves @PreAuthorize and JPA AuditorAware inside async tasks.',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: 'Using MODE_INHERITABLETHREADLOCAL with Thread Pools',
        symptom: 'Randomly, User B’s background job executes with User A’s permissions!',
        rootCause:
          'InheritableThreadLocal ONLY copies values when a new thread is spawned (new Thread()). Thread pools reuse existing threads, so pooled threads keep stale contexts or miss new ones.',
        fix: 'Keep MODE_THREADLOCAL and wrap executors with DelegatingSecurityContextAsyncTaskExecutor.',
      },
      {
        title: 'Calling SecurityContextHolder.getContext().setAuthentication(...) in Filters',
        symptom: 'Subtle race conditions under concurrent/async load.',
        rootCause: 'Mutating the shared/existing context instance instead of replacing it.',
        fix: 'Always create SecurityContext ctx = SecurityContextHolder.createEmptyContext(); ctx.setAuthentication(auth); SecurityContextHolder.setContext(ctx);',
      },
    ],
    quiz: {
      id: 'q-ctx-3',
      prompt:
        'Why should you NEVER set SecurityContextHolder.MODE_INHERITABLETHREADLOCAL to fix missing auth in @Async methods when using a ThreadPoolTaskExecutor?',
      options: [
        'MODE_INHERITABLETHREADLOCAL is deprecated and removed in Java 21.',
        'Thread pools reuse already-created threads, so InheritableThreadLocal fails to copy new contexts and risks leaking old user contexts.',
        'InheritableThreadLocal only copies roles, not the username.',
        'It disables SecurityContextHolderFilter cleanup on Tomcat threads.',
      ],
      correctIndex: 1,
      explanation:
        'InheritableThreadLocal copies values only at thread creation time. Thread pools pre-create and reuse threads, making InheritableThreadLocal unreliable and dangerous.',
    },
    interviewQuestions: [
      {
        id: 'iq-5',
        question: 'How does SecurityContextHolder work under the hood, and why does @Async lose the logged-in user?',
        difficulty: 'Senior',
        frequency: 'Very High',
        plainEnglishAnswer:
          'SecurityContextHolder stores the SecurityContext in a ThreadLocal by default. Synchronous calls stay on the Tomcat request thread so they see the user. @Async runs on a separate worker pool thread whose ThreadLocal is empty.',
        seniorDepth:
          'Explain why MODE_INHERITABLETHREADLOCAL is a trap with thread pools and show DelegatingSecurityContextAsyncTaskExecutor (or SecurityContextRunnable/Callable) as the safe production solution.',
        followUpTrap:
          'Follow-up: "What about Spring WebFlux (Reactive)?" -> ThreadLocal does NOT work in WebFlux because one request hops across Netty event-loop threads; WebFlux uses ReactiveSecurityContextHolder backed by Project Reactor’s Context!',
      },
    ],
  },
  {
    id: 'stateless-jwt-auth',
    number: 4,
    slug: 'stateless-jwt-auth',
    title: 'Stateless JWT Authentication in Production',
    shortTitle: '4. Stateless JWT Auth',
    tagline:
      'Building a rock-solid OncePerRequestFilter for JWT validation, SessionCreationPolicy.STATELESS, and real-world revocation trade-offs.',
    difficulty: 'Production Critical',
    estimatedMinutes: 15,
    interviewWeight: 'Must Know',
    plainEnglish: {
      analogyTitle: 'Festival Wristband vs Coat-Check Ticket',
      analogy:
        'A traditional HTTP Session is a coat-check ticket: the server holds a giant ledger in memory/Redis mapping ticket #4921 to "Alice". A JWT is a tamper-proof festival wristband signed with a secret holographic stamp: Alice carries her own name, roles, and expiration time right on her wrist. Every security guard can verify the stamp with math—no database lookup needed! The catch? If Alice’s wristband gets stolen before midnight, you can’t erase the wristband remotely without keeping a "banned wristbands" list.',
      coreTakeaway:
        'Stateless JWT means SessionCreationPolicy.STATELESS (Spring never creates an HttpSession). Your custom OncePerRequestFilter parses the Bearer token, validates the cryptographic signature & expiry, and populates SecurityContextHolder on EVERY single request.',
      keyTerms: [
        {
          term: 'OncePerRequestFilter',
          simpleMeaning:
            'A Spring base filter that guarantees your JWT check runs at most once per HTTP request, even across internal forwards/error dispatches.',
        },
        {
          term: 'SessionCreationPolicy.STATELESS',
          simpleMeaning:
            'Tells Spring Security: "Never create an HttpSession and never read SecurityContext from a session."',
        },
        {
          term: 'Access Token vs Refresh Token',
          simpleMeaning:
            'Short-lived Access JWT (5–15 min) for fast stateless API calls; long-lived Refresh Token (stored/revocable in DB/Redis + HttpOnly cookie) to get new access tokens.',
        },
        {
          term: 'JWT Revocation Trade-off',
          simpleMeaning:
            'Pure JWTs cannot be revoked before expiry. Production apps combine short TTLs with a Redis denylist (jti) or tokenVersion check for critical logouts.',
        },
      ],
    },
    diagrams: [
      {
        id: 'step-jwt-request',
        title: 'Step-by-Step: Stateless JWT Filter Execution',
        subtitle: 'Trace a request carrying Authorization: Bearer <jwt> through your custom filter and error handling.',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 250,
        nodes: [
          {
            id: 'j1',
            label: '1. Extract Header',
            sublabel: 'Authorization: Bearer ...',
            x: 20,
            y: 80,
            width: 165,
            height: 76,
            layer: 'client',
            simpleSummary: 'Checks if Bearer header exists. If missing, passes anonymously!',
            whyItExists: 'Public routes still pass through this filter.',
          },
          {
            id: 'j2',
            label: '2. Verify Signature & Exp',
            sublabel: 'RS256 / HS256 + Claims',
            x: 215,
            y: 80,
            width: 175,
            height: 76,
            layer: 'auth',
            simpleSummary: 'Verifies crypto signature, exp, iss, and aud.',
            whyItExists: 'Prevents forged or expired tokens.',
          },
          {
            id: 'j3',
            label: '3. Build Authentication',
            sublabel: 'From claims (or DB)',
            x: 420,
            y: 80,
            width: 165,
            height: 76,
            layer: 'filter',
            simpleSummary: 'Extracts username & roles into Authentication token.',
            whyItExists: 'Avoids DB hit per request when roles are in JWT.',
          },
          {
            id: 'j4',
            label: '4. Set SecurityContext',
            sublabel: 'createEmptyContext()',
            x: 615,
            y: 80,
            width: 165,
            height: 76,
            layer: 'context',
            simpleSummary: 'Populates SecurityContextHolder for this thread only.',
            whyItExists: 'AuthorizationFilter & @PreAuthorize read from here.',
          },
          {
            id: 'j5',
            label: '5. AuthorizationFilter',
            sublabel: 'Permit or 401/403',
            x: 805,
            y: 80,
            width: 135,
            height: 76,
            layer: 'success',
            simpleSummary: 'Enforces endpoint rules and enters Controller.',
            whyItExists: 'Final access check.',
          },
        ],
        edges: [
          { id: 'je1', from: 'j1', to: 'j2', label: 'has Bearer' },
          { id: 'je2', from: 'j2', to: 'j3', label: 'valid' },
          { id: 'je3', from: 'j3', to: 'j4', label: 'token' },
          { id: 'je4', from: 'j4', to: 'j5', label: 'doFilter()', style: 'success' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Check Header — Do NOT Fail Early on Missing Token!',
            activeNodeIds: ['j1'],
            activeEdgeIds: [],
            plainEnglish:
              'Look for "Authorization: Bearer <token>". Crucial rule: if there is NO header, do NOT return 401 here! Just call filterChain.doFilter() so public endpoints like /api/public/** or /swagger-ui still work.',
            underTheHood:
              'AuthorizationFilter at the end of the chain knows which endpoints are permitAll() vs authenticated() and will trigger 401 automatically if a protected route is hit without auth.',
            contextSnapshot: [
              { label: 'Header', value: 'Bearer eyJhbGciOiJSUzI1NiJ9...', tone: 'neutral' },
            ],
          },
          {
            stepNumber: 2,
            title: 'Cryptographic Verification (and What to Do on Expired JWT)',
            activeNodeIds: ['j2'],
            activeEdgeIds: ['je1'],
            plainEnglish:
              'Verify the signature (never trust the "alg" header blindly!), check expiration (exp), and issuer (iss). If the JWT is expired or tampered with, clear SecurityContext and delegate to AuthenticationEntryPoint for a clean 401 JSON response.',
            underTheHood:
              'Beware: if your filter throws a generic JwtException instead of AuthenticationException, ExceptionTranslationFilter will NOT catch it and Tomcat will return 500 Internal Server Error!',
            contextSnapshot: [
              { label: 'Signature', value: 'Valid RS256', tone: 'authenticated' },
              { label: 'Expired?', value: 'No (expires in 12m)', tone: 'authenticated' },
            ],
          },
          {
            stepNumber: 3,
            title: 'Construct Authentication (DB vs Zero-DB Trade-off)',
            activeNodeIds: ['j3'],
            activeEdgeIds: ['je2'],
            plainEnglish:
              'Convert the JWT subject and roles claim into GrantedAuthority objects. Senior tip: reading roles straight from the JWT avoids a DB query on every API call—but means role changes take up to 15 minutes (TTL) to apply.',
            underTheHood:
              'If you call UserDetailsService inside JwtFilter on every request, you get immediate revocation/role updates, at the cost of a DB/Redis read per HTTP request.',
            contextSnapshot: [
              { label: 'Subject', value: 'alice@acme.io', tone: 'authenticated' },
              { label: 'Roles', value: '[ROLE_USER]', tone: 'authenticated' },
            ],
          },
          {
            stepNumber: 4,
            title: 'Set SecurityContext & Continue Chain',
            activeNodeIds: ['j4'],
            activeEdgeIds: ['je3'],
            plainEnglish:
              'Store the Authentication in a fresh SecurityContext and call filterChain.doFilter(request, response). Remember: since we are STATELESS, this vanishes as soon as the request ends.',
            underTheHood:
              'Also ensure you configured SessionCreationPolicy.STATELESS so Spring never creates a JSESSIONID cookie.',
            contextSnapshot: [
              { label: 'SecurityContext', value: 'Populated for request', tone: 'authenticated' },
              { label: 'HttpSession', value: 'None (STATELESS)', tone: 'neutral' },
            ],
          },
          {
            stepNumber: 5,
            title: 'AuthorizationFilter Evaluates Rules',
            activeNodeIds: ['j5'],
            activeEdgeIds: ['je4'],
            plainEnglish:
              'AuthorizationFilter checks SecurityContextHolder, sees Alice has ROLE_USER, and allows the request into your @RestController!',
            underTheHood:
              'Note: In Spring Boot, if you use OAuth2 Resource Server (spring-boot-starter-oauth2-resource-server), Spring provides BearerTokenAuthenticationFilter out of the box so you don’t even have to write this filter manually!',
            contextSnapshot: [
              { label: 'Outcome', value: '200 OK -> Controller executed', tone: 'authenticated' },
            ],
          },
        ],
      },
    ],
    comparison: {
      title: 'Stateful Sessions (Redis/Cookie) vs Stateless JWTs',
      leftHeader: 'Stateful Session (HttpOnly Cookie + Redis)',
      rightHeader: 'Stateless JWT (Bearer Header)',
      rows: [
        {
          aspect: 'Instant Logout / Ban User?',
          leftValue: 'Yes — delete 1 key in Redis and session dies immediately',
          rightValue: 'Hard — JWT stays valid until exp unless you add a Redis denylist',
        },
        {
          aspect: 'Cross-Service Verification',
          leftValue: 'Requires shared session store or auth introspection call',
          rightValue: 'Any microservice verifies signature locally with Public Key (JWKS)',
        },
        {
          aspect: 'CSRF Vulnerability?',
          leftValue: 'Yes (cookies auto-sent by browser) -> needs CSRF token + SameSite',
          rightValue: 'No if sent in Authorization header (but watch XSS if in localStorage!)',
        },
      ],
    },
    codeExamples: [
      {
        id: 'jwt-once-per-req',
        label: 'Clean OncePerRequestFilter + Exception Handling',
        badge: 'Production Ready',
        tone: 'good',
        code: `public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final AuthenticationEntryPoint entryPoint;

    @Override
    protected void doFilterInternal(
            HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {

        String header = req.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(req, res); // Let public endpoints pass; AuthZ will block protected ones
            return;
        }

        try {
            String token = header.substring(7);
            Authentication auth = jwtService.verifyAndBuildAuth(token);

            SecurityContext ctx = SecurityContextHolder.createEmptyContext();
            ctx.setAuthentication(auth);
            SecurityContextHolder.setContext(ctx);

            chain.doFilter(req, res);
        } catch (JwtException ex) {
            SecurityContextHolder.clearContext();
            // Delegate cleanly instead of letting JwtException turn into a 500 error!
            entryPoint.commence(req, res, new InsufficientAuthenticationException("Invalid JWT", ex));
        }
    }
}`,
        annotations: [
          {
            lines: '10-14',
            title: 'Pass through when no Bearer token',
            explanation:
              'Never short-circuit with 401 when the header is absent, otherwise permitAll() routes like /api/auth/login or /actuator/health would break.',
          },
          {
            lines: '25-29',
            title: 'Preventing 500 Internal Server Error on Bad JWT',
            explanation:
              'ExceptionTranslationFilter only handles AuthenticationException and AccessDeniedException. Catching JwtException and delegating to AuthenticationEntryPoint guarantees a clean 401.',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: 'Expired JWT Causes HTTP 500 Instead of HTTP 401',
        symptom: 'Clients sending an expired token receive 500 Internal Server Error.',
        rootCause:
          'jjwt / Nimbus throws ExpiredJwtException inside your filter, which is NOT a Spring AuthenticationException, so ExceptionTranslationFilter ignores it.',
        fix: 'Catch JwtException in your filter, clear SecurityContextHolder, and invoke AuthenticationEntryPoint (or HandlerExceptionResolver) to return 401.',
      },
      {
        title: 'Storing JWTs in localStorage Without Considering XSS',
        symptom: 'Security audit flags token theft risk.',
        rootCause: 'Any third-party JS or XSS script can read localStorage and steal the JWT.',
        fix: 'For browser apps, prefer HttpOnly + Secure + SameSite cookies (with CSRF protection) or the BFF (Backend-for-Frontend) pattern.',
      },
    ],
    quiz: {
      id: 'q-jwt-4',
      prompt:
        'In a stateless JWT architecture, why should your JwtAuthFilter call chain.doFilter() instead of returning 401 immediately when the Authorization header is missing?',
      options: [
        'Because Tomcat requires every filter to call chain.doFilter() at least once.',
        'Because public endpoints (permitAll) also pass through the filter; AuthorizationFilter later enforces 401 only if the URL requires authentication.',
        'Because Spring Security retries the filter automatically on the second pass.',
        'So that CorsFilter can inspect the response body first.',
      ],
      correctIndex: 1,
      explanation:
        'A SecurityFilterChain runs on every matching URL, including permitAll() endpoints like /api/auth/login. Leaving SecurityContext empty lets public routes succeed while AuthorizationFilter blocks protected routes.',
    },
    interviewQuestions: [
      {
        id: 'iq-6',
        question: 'If JWTs are stateless, how do you handle "Logout" or "Revoke compromised user" in production?',
        difficulty: 'Senior',
        frequency: 'Very High',
        plainEnglishAnswer:
          'You cannot delete a JWT from a user’s device, so you use short-lived Access Tokens (5–15 minutes) paired with stateful Refresh Tokens stored in Redis/DB. On logout, delete the Refresh Token. If immediate revocation is mandatory (e.g., compromised account or admin ban), maintain a small Redis denylist of revoked token IDs (jti) or a per-user tokenVersion timestamp with TTL equal to the remaining access token lifetime.',
        seniorDepth:
          'Discuss the scalability math: keeping a Redis denylist ONLY for explicitly revoked/logged-out tokens until their short 10-min TTL expires keeps Redis tiny compared to storing every active session.',
        followUpTrap:
          'Follow-up: "What if you just check the users table on every request?" -> Then you’ve lost the stateless DB-offloading benefit of JWTs, though a fast Redis cache or opaque token introspection can be simpler for monoliths.',
      },
    ],
  },
];
