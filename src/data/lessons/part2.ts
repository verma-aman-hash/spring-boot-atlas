import { Lesson } from '../../types/atlas';

export const lessonsPart2: Lesson[] = [
  {
    id: 'authorization-rbac-method',
    number: 5,
    slug: 'authorization-rbac-method',
    title: 'Authorization: URL Rules, Method Security & 401 vs 403',
    shortTitle: '5. Authorization & 401 vs 403',
    tagline:
      'Understanding hasRole vs hasAuthority, AuthorizationFilter, @PreAuthorize AOP proxies, and when Spring returns 401 vs 403.',
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    interviewWeight: 'Must Know',
    plainEnglish: {
      analogyTitle: 'Building Badge vs Executive Floor Keycard',
      analogy:
        'Authentication answers "Who are you?" (showing your passport at reception -> fail = 401 Unauthorized). Authorization answers "Are you allowed in THIS room?" (swiping your badge at the server room -> fail = 403 Forbidden). URL rules (requestMatchers) are the reception desk checking which hallway you’re walking down; Method Security (@PreAuthorize) is the biometric lock on the vault door inside your Service layer—even if someone enters from a background job or another controller, the vault still checks!',
      coreTakeaway:
        'Use URL-level authorizeHttpRequests for coarse-grained route protection (defense-in-depth), and @EnableMethodSecurity + @PreAuthorize for fine-grained business rules ("can Alice edit invoice #99?").',
      keyTerms: [
        {
          term: '401 Unauthorized',
          simpleMeaning:
            'Actually means "Unauthenticated" — we don’t know who you are (missing, expired, or invalid token).',
        },
        {
          term: '403 Forbidden',
          simpleMeaning:
            'We DO know who you are (valid login/token), but you lack the role or permission for this resource.',
        },
        {
          term: 'hasRole("ADMIN") vs hasAuthority("ROLE_ADMIN")',
          simpleMeaning:
            'hasRole automatically adds the "ROLE_" prefix! hasAuthority checks the exact string without adding any prefix.',
        },
        {
          term: '@PreAuthorize',
          simpleMeaning:
            'SpEL expression evaluated by a Spring AOP proxy right before a service/controller method runs.',
        },
      ],
    },
    diagrams: [
      {
        id: 'arch-401-vs-403',
        title: 'Decision Flow: How Spring Decides 200 vs 401 vs 403',
        subtitle: 'Click any node to see how ExceptionTranslationFilter and AuthorizationFilter route failures.',
        mode: 'architecture',
        viewBoxWidth: 960,
        viewBoxHeight: 340,
        legend: [
          { label: 'Authorization Gate', layer: 'filter' },
          { label: 'Exception Handler', layer: 'proxy' },
          { label: '401 / 403 Outcome', layer: 'danger' },
          { label: 'Granted', layer: 'success' },
        ],
        nodes: [
          {
            id: 'z-req',
            label: 'AuthorizationFilter',
            sublabel: 'Checks requestMatchers',
            x: 30,
            y: 125,
            width: 175,
            height: 76,
            layer: 'filter',
            springClass: 'AuthorizationFilter',
            simpleSummary:
              'Evaluates SecurityContextHolder.getContext().getAuthentication() against the matched URL rule.',
            whyItExists: 'Centralized enforcement of URL access rules.',
          },
          {
            id: 'z-anon',
            label: 'Is User Authenticated?',
            sublabel: 'AnonymousAuthenticationToken?',
            x: 255,
            y: 125,
            width: 195,
            height: 76,
            layer: 'auth',
            simpleSummary:
              'Note: In Spring Security, unauthenticated users aren’t null—AnonymousAuthenticationFilter sets an AnonymousAuthenticationToken!',
            whyItExists:
              'Allows consistent AuthorizationManager checks without NullPointerExceptions.',
            interviewTrap:
              'Interviewers ask: "If SecurityContext has AnonymousAuthenticationToken, is auth != null true?" YES! Always check AuthenticationTrustResolver.isAnonymous() or authenticated != false.',
          },
          {
            id: 'z-401',
            label: '401 Unauthorized',
            sublabel: 'AuthenticationEntryPoint',
            x: 525,
            y: 25,
            width: 200,
            height: 74,
            layer: 'danger',
            springClass: 'AuthenticationEntryPoint',
            badge: '401',
            simpleSummary:
              'ExceptionTranslationFilter sees an anonymous user tried to hit a protected route and invokes AuthenticationEntryPoint.',
            whyItExists: 'Prompts client to log in or refresh token.',
          },
          {
            id: 'z-has-role',
            label: 'Has Required Role/Authority?',
            sublabel: 'e.g. ROLE_ADMIN',
            x: 525,
            y: 130,
            width: 200,
            height: 74,
            layer: 'filter',
            simpleSummary: 'Compares user’s GrantedAuthorities against rule or @PreAuthorize expression.',
            whyItExists: 'Enforces least privilege.',
          },
          {
            id: 'z-403',
            label: '403 Forbidden',
            sublabel: 'AccessDeniedHandler',
            x: 755,
            y: 235,
            width: 185,
            height: 74,
            layer: 'danger',
            springClass: 'AccessDeniedHandler',
            badge: '403',
            simpleSummary:
              'User IS authenticated, but failed role check (or CSRF check!). ExceptionTranslationFilter invokes AccessDeniedHandler.',
            whyItExists: 'Tells client "re-authenticating won’t help; you lack permission."',
          },
          {
            id: 'z-200',
            label: 'Controller / @PreAuthorize',
            sublabel: 'Method-level check -> 200 OK',
            x: 755,
            y: 80,
            width: 185,
            height: 76,
            layer: 'success',
            springClass: '@EnableMethodSecurity',
            badge: 'Allowed',
            simpleSummary: 'URL check passed. Now Spring AOP proxies run @PreAuthorize before service methods.',
            whyItExists: 'Defense-in-depth plus entity-ownership checks (#userId == authentication.name).',
          },
        ],
        edges: [
          { id: 'ze1', from: 'z-req', to: 'z-anon', label: 'check auth' },
          { id: 'ze2', from: 'z-anon', to: 'z-401', label: 'No (Anonymous)', style: 'danger' },
          { id: 'ze3', from: 'z-anon', to: 'z-has-role', label: 'Yes (Logged in)', style: 'success' },
          { id: 'ze4', from: 'z-has-role', to: 'z-200', label: 'Match', style: 'success' },
          { id: 'ze5', from: 'z-has-role', to: 'z-403', label: 'Mismatch', style: 'danger' },
        ],
      },
      {
        id: 'step-method-aop',
        title: 'Step-by-Step: How @PreAuthorize Works via Spring AOP Proxy',
        subtitle: 'See why self-invocation inside the same class silently skips @PreAuthorize!',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 230,
        nodes: [
          {
            id: 'm1',
            label: '1. Controller',
            sublabel: 'Calls injected InvoiceService',
            x: 30,
            y: 75,
            width: 175,
            height: 74,
            layer: 'app',
            simpleSummary: 'Holds a CGLIB proxy reference, not the raw object.',
            whyItExists: 'Spring DI injects proxies automatically.',
          },
          {
            id: 'm2',
            label: '2. Security AOP Proxy',
            sublabel: 'AuthorizationManagerBeforeMethodInterceptor',
            x: 265,
            y: 75,
            width: 230,
            height: 74,
            layer: 'auth',
            simpleSummary: 'Evaluates SpEL: @authz.isOwner(#id, authentication).',
            whyItExists: 'Intercepts external method calls.',
          },
          {
            id: 'm3',
            label: '3. Target InvoiceService',
            sublabel: 'deleteInvoice(Long id)',
            x: 555,
            y: 75,
            width: 185,
            height: 74,
            layer: 'success',
            simpleSummary: 'Business logic runs ONLY if SpEL returned true.',
            whyItExists: 'Clean domain code free of auth boilerplate.',
          },
          {
            id: 'm4',
            label: 'Self-Call Trap (this.method)',
            sublabel: 'Bypasses Proxy!',
            x: 775,
            y: 75,
            width: 165,
            height: 74,
            layer: 'danger',
            simpleSummary: 'Calling this.deleteInvoice() skips step 2 completely!',
            whyItExists: 'Classic Spring AOP proxy limitation.',
          },
        ],
        edges: [
          { id: 'me1', from: 'm1', to: 'm2', label: 'external call' },
          { id: 'me2', from: 'm2', to: 'm3', label: 'SpEL = true', style: 'success' },
          { id: 'me3', from: 'm3', to: 'm4', label: 'this.other()', style: 'danger' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Controller Invokes the Spring Proxy',
            activeNodeIds: ['m1'],
            activeEdgeIds: [],
            plainEnglish:
              'When Spring injects InvoiceService into your Controller, it actually injects a generated proxy wrapper because @PreAuthorize is present on the class.',
            underTheHood:
              'Spring Security 6 uses @EnableMethodSecurity (enabled by default for prePostEnabled=true, replacing the older @EnableGlobalMethodSecurity).',
            contextSnapshot: [{ label: 'Bean Type', value: 'InvoiceService$$SpringCGLIB$$0', tone: 'neutral' }],
          },
          {
            stepNumber: 2,
            title: 'AOP Interceptor Evaluates SpEL Expression',
            activeNodeIds: ['m2'],
            activeEdgeIds: ['me1'],
            plainEnglish:
              'Before your method runs, the interceptor evaluates the SpEL rule—for example, checking if the user has ROLE_ADMIN OR owns the requested invoice ID.',
            underTheHood:
              'You can even reference custom Spring beans inside @PreAuthorize using @beanName.method(#arg, authentication)!',
            contextSnapshot: [{ label: 'SpEL Check', value: '@invoiceGuard.isOwner(#id, principal)', tone: 'authenticated' }],
          },
          {
            stepNumber: 3,
            title: 'Target Method Executes (or Throws AccessDeniedException)',
            activeNodeIds: ['m3'],
            activeEdgeIds: ['me2'],
            plainEnglish:
              'If SpEL evaluates to true, your clean business method runs. If false, AccessDeniedException is thrown—and wait: if @RestControllerAdvice catches Exception.class broadly, it can accidentally turn 403 into 500!',
            underTheHood:
              'Always let AccessDeniedException bubble to ExceptionTranslationFilter OR handle AuthorizationDeniedException explicitly with HTTP 403 in @RestControllerAdvice.',
            contextSnapshot: [{ label: 'Access', value: 'Granted -> deleteInvoice() runs', tone: 'authenticated' }],
          },
          {
            stepNumber: 4,
            title: 'The Classic Trap: Internal this.method() Self-Invocation',
            activeNodeIds: ['m4'],
            activeEdgeIds: ['me3'],
            plainEnglish:
              'If public method A() inside InvoiceService calls this.deleteInvoice() directly, it bypasses the AOP proxy completely and @PreAuthorize NEVER runs!',
            underTheHood:
              'Same exact reason @Transactional and @Async fail on self-invocation. Fix by moving the protected method to another bean or invoking through the proxy.',
            contextSnapshot: [{ label: 'WARNING', value: '@PreAuthorize SKIPPED on this.call()!', tone: 'error' }],
          },
        ],
      },
    ],
    codeExamples: [
      {
        id: 'authz-modern',
        label: 'URL Matchers + Method Security (Security 6.x)',
        badge: 'Best Practice',
        tone: 'good',
        code: `@Configuration
@EnableMethodSecurity // Replaces @EnableGlobalMethodSecurity(prePostEnabled = true)
public class MethodSecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                // Most specific rules FIRST; fallback last!
                .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN") // checks "ROLE_ADMIN"
                .requestMatchers("/api/billing/**").hasAuthority("SCOPE_billing.write")
                .anyRequest().authenticated()
            )
            .build();
    }
}

@Service
public class InvoiceService {

    // Checks both role AND ownership using a dedicated Spring bean (@invoiceGuard)
    @PreAuthorize("hasRole('ADMIN') or @invoiceGuard.isOwner(#invoiceId, authentication.name)")
    public InvoiceDto getInvoice(Long invoiceId) {
        return invoiceRepo.findDtoById(invoiceId);
    }
}`,
        annotations: [
          {
            lines: '9-13',
            title: 'First-Match-Wins Ordering',
            explanation:
              'Rules in authorizeHttpRequests() are evaluated top-to-bottom. Putting .anyRequest().authenticated() first causes a startup exception or blocks later matchers.',
          },
          {
            lines: '11-12',
            title: 'hasRole vs hasAuthority',
            explanation:
              'hasRole("ADMIN") checks GrantedAuthority("ROLE_ADMIN"). hasAuthority("SCOPE_billing.write") checks the literal string without prefixing ROLE_.',
          },
          {
            lines: '23',
            title: 'Bean Invocation inside @PreAuthorize',
            explanation:
              'Keep authorization queries out of controllers by delegating ownership checks to a @Component("invoiceGuard") bean.',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: '@RestControllerAdvice Catching Exception.class Breaks 403 on @PreAuthorize',
        symptom: 'Unauthorized URLs return 403, but failing @PreAuthorize returns 500 Internal Server Error!',
        rootCause:
          'Unlike URL AuthorizationFilter (outside DispatcherServlet), @PreAuthorize throws AuthorizationDeniedException INSIDE DispatcherServlet. A broad @ExceptionHandler(Exception.class) swallows it before ExceptionTranslationFilter sees it!',
        fix: 'Add @ExceptionHandler(AccessDeniedException.class) returning 403 Forbidden (or rethrow it so ExceptionTranslationFilter handles it).',
      },
      {
        title: 'Double "ROLE_" Prefix Bug',
        symptom: 'User has authority "ROLE_ADMIN", yet hasRole("ROLE_ADMIN") fails.',
        rootCause: 'hasRole("ROLE_ADMIN") checks for "ROLE_ROLE_ADMIN" in older versions or throws IllegalArgumentException in Security 6.',
        fix: 'Pass "ADMIN" to hasRole("ADMIN"), or pass "ROLE_ADMIN" to hasAuthority("ROLE_ADMIN").',
      },
    ],
    quiz: {
      id: 'q-authz-5',
      prompt:
        'A user logs in with a valid JWT containing authority "ROLE_VIEWER", and hits DELETE /api/admin/users/5 which requires hasRole("ADMIN"). What happens if your @RestControllerAdvice has @ExceptionHandler(Exception.class) returning 500?',
      options: [
        'It still returns 403 because URL AuthorizationFilter runs BEFORE DispatcherServlet.',
        'It returns 500 because AuthorizationFilter delegates to @RestControllerAdvice.',
        'It returns 401 because ROLE_VIEWER is treated as anonymous.',
        'It returns 200 OK because DELETE is ignored by AuthorizationFilter.',
      ],
      correctIndex: 0,
      explanation:
        'URL-level AuthorizationFilter runs BEFORE DispatcherServlet, so @RestControllerAdvice never sees it and ExceptionTranslationFilter returns 403. That 500 trap ONLY happens with @PreAuthorize inside controllers/services!',
    },
    interviewQuestions: [
      {
        id: 'iq-7',
        question: 'What is the difference between 401 and 403, and how does Spring Security decide which to return?',
        difficulty: 'Mid',
        frequency: 'Very High',
        plainEnglishAnswer:
          '401 Unauthorized means the user is not authenticated (missing or invalid credentials). 403 Forbidden means the user IS authenticated, but does not have permission for that action. In Spring Security, ExceptionTranslationFilter uses AuthenticationTrustResolver: if the current Authentication is anonymous/missing, it calls AuthenticationEntryPoint (401); if the user is authenticated, it calls AccessDeniedHandler (403).',
        seniorDepth:
          'Also note that CsrfFilter failures throw InvalidCsrfTokenException (an AccessDeniedException), which produces 403 even if the user isn’t logged in—a classic debugging gotcha!',
        followUpTrap:
          'Follow-up: "Why did my @PreAuthorize failure return 500?" -> Broad @ExceptionHandler(Exception.class) in @RestControllerAdvice swallowed AccessDeniedException before ExceptionTranslationFilter could handle it.',
      },
    ],
  },
  {
    id: 'csrf-cors-browser',
    number: 6,
    slug: 'csrf-cors-browser',
    title: 'CSRF, CORS & Browser vs API Security',
    shortTitle: '6. CSRF & CORS Demystified',
    tagline:
      'When to disable CSRF vs when disabling it creates a critical vulnerability, plus why CORS preflight OPTIONS breaks with Spring Security.',
    difficulty: 'Production Critical',
    estimatedMinutes: 13,
    interviewWeight: 'High Yield',
    plainEnglish: {
      analogyTitle: 'Forged Signature on Auto-Mailed Checks (CSRF) vs Building Guest List (CORS)',
      analogy:
        'Cookies are like an automatic company stamp: whenever your browser sends a letter to bank.com—even if a shady website tricked you into clicking a hidden form—the browser AUTOMATICALLY attaches your bank.com cookie! CSRF protection requires an extra secret code that only bank.com’s own frontend can read. Meanwhile, CORS is the browser’s guest list: evil.com’s JavaScript asks bank.com "May I read the response?"—if bank.com doesn’t send Access-Control-Allow-Origin: https://evil.com, the browser hides the response.',
      coreTakeaway:
        'CSRF is ONLY needed when browsers automatically attach credentials (Session Cookies, Basic Auth in browser, or JWT inside Cookies). If your API ONLY accepts Authorization: Bearer <jwt> headers set by JS, CSRF attacks cannot happen—and you can safely disable CSRF.',
      keyTerms: [
        {
          term: 'CORS (Cross-Origin Resource Sharing)',
          simpleMeaning:
            'Browser security rule blocking JS on app.com from reading responses from api.com unless api.com explicitly opts in via headers.',
        },
        {
          term: 'Preflight OPTIONS Request',
          simpleMeaning:
            'Browser’s "permission check" sent BEFORE a POST/PUT/Authorization call. Note: browsers NEVER send Auth headers or cookies on OPTIONS!',
        },
        {
          term: 'CSRF (Cross-Site Request Forgery)',
          simpleMeaning:
            'Attack where evil.com triggers a state-changing request to your backend and the browser silently attaches the user’s session cookie.',
        },
        {
          term: 'CookieCsrfTokenRepository',
          simpleMeaning:
            'Spring’s SPA pattern: sends a readable XSRF-TOKEN cookie that React/Angular reads and echoes back in an X-XSRF-TOKEN header.',
        },
      ],
    },
    diagrams: [
      {
        id: 'arch-cors-csrf',
        title: 'Interactive Architecture: How CORS Preflight & CSRF Interact in Spring Security',
        subtitle: 'Click nodes to see why CorsFilter MUST run early and when CsrfFilter blocks requests.',
        mode: 'architecture',
        viewBoxWidth: 960,
        viewBoxHeight: 330,
        legend: [
          { label: 'Browser Request', layer: 'client' },
          { label: 'CORS & CSRF Filters', layer: 'filter' },
          { label: 'Auth / AuthZ', layer: 'auth' },
          { label: 'Outcome', layer: 'success' },
        ],
        nodes: [
          {
            id: 'cc-browser',
            label: 'React SPA (localhost:5173)',
            sublabel: 'Calls api.acme.io:8080',
            x: 20,
            y: 120,
            width: 175,
            height: 76,
            layer: 'client',
            simpleSummary: 'Different origin (port 5173 vs 8080) triggers CORS preflight OPTIONS.',
            whyItExists: 'Modern frontend + backend separation.',
          },
          {
            id: 'cc-cors',
            label: 'CorsFilter',
            sublabel: 'Runs FIRST in Security Chain',
            x: 245,
            y: 120,
            width: 185,
            height: 76,
            layer: 'filter',
            springClass: 'org.springframework.web.filter.CorsFilter',
            badge: 'Must be #1',
            simpleSummary:
              'Intercepts OPTIONS preflight and responds 200 OK with Access-Control-Allow-Origin BEFORE auth runs.',
            whyItExists: 'Browsers strip Authorization headers from OPTIONS preflight requests.',
            interviewTrap:
              'Putting CORS config ONLY on @CrossOrigin or WebMvcConfigurer often fails when Spring Security rejects OPTIONS with 401 before MVC runs! Always configure http.cors()!',
          },
          {
            id: 'cc-csrf',
            label: 'CsrfFilter',
            sublabel: 'Checks POST / PUT / DELETE',
            x: 485,
            y: 45,
            width: 195,
            height: 74,
            layer: 'filter',
            springClass: 'org.springframework.security.web.csrf.CsrfFilter',
            simpleSummary:
              'Validates X-XSRF-TOKEN header on mutating requests. Skips GET/HEAD/OPTIONS.',
            whyItExists: 'Stops forged form/fetch requests from evil sites carrying your cookies.',
            interviewTrap:
              'Even on a permitAll() POST endpoint like /api/login, if CSRF is enabled without a token, Spring returns 403 Forbidden!',
          },
          {
            id: 'cc-jwt',
            label: 'Auth & AuthZ Filters',
            sublabel: 'Bearer JWT or Session Cookie',
            x: 485,
            y: 205,
            width: 195,
            height: 74,
            layer: 'auth',
            simpleSummary: 'Validates credentials and permissions.',
            whyItExists: 'Protects API resources.',
          },
          {
            id: 'cc-ok',
            label: '200 OK + CORS Headers',
            sublabel: 'Browser lets JS read body',
            x: 745,
            y: 120,
            width: 190,
            height: 76,
            layer: 'success',
            simpleSummary: 'API response reaches your React/Angular code safely.',
            whyItExists: 'Secure cross-origin communication.',
          },
        ],
        edges: [
          { id: 'cce1', from: 'cc-browser', to: 'cc-cors', label: 'OPTIONS / POST' },
          { id: 'cce2', from: 'cc-cors', to: 'cc-csrf', label: 'Cookie auth', style: 'dashed' },
          { id: 'cce3', from: 'cc-cors', to: 'cc-jwt', label: 'Bearer JWT', style: 'success' },
          { id: 'cce4', from: 'cc-csrf', to: 'cc-ok', label: 'Valid XSRF', style: 'success' },
          { id: 'cce5', from: 'cc-jwt', to: 'cc-ok', label: 'Authorized', style: 'success' },
        ],
      },
      {
        id: 'step-csrf-decision',
        title: 'Step-by-Step: Should You Enable or Disable CSRF?',
        subtitle: 'Walk through the exact security decision checklist used in architecture reviews.',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 230,
        nodes: [
          {
            id: 'd1',
            label: '1. Browser Clients?',
            sublabel: 'Or service-to-service only?',
            x: 30,
            y: 75,
            width: 190,
            height: 74,
            layer: 'client',
            simpleSummary: 'Check if requests originate from a web browser.',
            whyItExists: 'Non-browser clients don’t auto-attach cookies.',
          },
          {
            id: 'd2',
            label: '2. Auth in Cookie?',
            sublabel: 'JSESSIONID or JWT cookie?',
            x: 270,
            y: 75,
            width: 200,
            height: 74,
            layer: 'filter',
            simpleSummary: 'Cookies are auto-sent by browsers on cross-site requests.',
            whyItExists: 'Root cause of CSRF.',
          },
          {
            id: 'd3',
            label: '3a. Enable CSRF + SameSite',
            sublabel: 'CookieCsrfTokenRepository',
            x: 520,
            y: 25,
            width: 200,
            height: 74,
            layer: 'auth',
            simpleSummary: 'Use SPA CsrfTokenRequestAttributeHandler in Security 6.',
            whyItExists: 'Protects cookie-based sessions.',
          },
          {
            id: 'd4',
            label: '3b. Disable CSRF Safely',
            sublabel: 'Authorization: Bearer header',
            x: 520,
            y: 135,
            width: 200,
            height: 74,
            layer: 'success',
            simpleSummary: 'Bearer headers must be set explicitly by JS, so CSRF cannot forge them.',
            whyItExists: 'Avoids pointless token friction in pure APIs.',
          },
          {
            id: 'd5',
            label: '4. Configure http.cors()',
            sublabel: 'Explicit origins only!',
            x: 760,
            y: 75,
            width: 175,
            height: 74,
            layer: 'app',
            simpleSummary: 'Never combine allowCredentials(true) with allowedOrigins("*").',
            whyItExists: 'Spec & security requirement.',
          },
        ],
        edges: [
          { id: 'de1', from: 'd1', to: 'd2', label: 'Yes' },
          { id: 'de2', from: 'd2', to: 'd3', label: 'Yes (Cookie)', style: 'dashed' },
          { id: 'de3', from: 'd2', to: 'd4', label: 'No (Bearer)', style: 'success' },
          { id: 'de4', from: 'd3', to: 'd5', label: 'plus CORS' },
          { id: 'de5', from: 'd4', to: 'd5', label: 'plus CORS', style: 'success' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Identify Who Calls Your Backend',
            activeNodeIds: ['d1'],
            activeEdgeIds: [],
            plainEnglish:
              'If your service is ONLY called by other microservices or mobile apps (not browsers), CSRF attacks don’t apply.',
            underTheHood: 'CSRF exploits the browser’s ambient authority (automatic cookie attachment).',
            contextSnapshot: [{ label: 'Caller', value: 'Web Browser (SPA or SSR)', tone: 'neutral' }],
          },
          {
            stepNumber: 2,
            title: 'Check How Auth Credentials Travel',
            activeNodeIds: ['d2'],
            activeEdgeIds: ['de1'],
            plainEnglish:
              'Does the browser attach your auth credential AUTOMATICALLY (Session Cookie, HttpOnly JWT Cookie, or Browser Basic Auth), or does your JS explicitly put it in an Authorization header?',
            underTheHood:
              'Common trap: Developers move JWT into an HttpOnly cookie to stop XSS, then leave CSRF disabled! That re-opens CSRF completely!',
            contextSnapshot: [{ label: 'Rule', value: 'Cookies = Enable CSRF | Bearer Header = Disable CSRF', tone: 'warning' }],
          },
          {
            stepNumber: 3,
            title: 'Apply the Right CSRF Strategy',
            activeNodeIds: ['d3', 'd4'],
            activeEdgeIds: ['de2', 'de3'],
            plainEnglish:
              'If using cookies (including BFF / OAuth2 Login), keep CSRF enabled with CookieCsrfTokenRepository.withHttpOnlyFalse() + SameSite=Lax/Strict. If strictly using Authorization: Bearer headers, disable CSRF.',
            underTheHood:
              'In Spring Security 6, CSRF tokens use XOR BREACH protection by default; SPAs using CookieCsrfTokenRepository need CsrfTokenRequestAttributeHandler (not XorCsrfTokenRequestAttributeHandler) or a custom SPA handler.',
            contextSnapshot: [{ label: 'Security 6 Note', value: 'Watch XOR BREACH handler for SPAs!', tone: 'warning' }],
          },
          {
            stepNumber: 4,
            title: 'Configure CORS Inside Security (Not Just MVC)',
            activeNodeIds: ['d5'],
            activeEdgeIds: ['de4', 'de5'],
            plainEnglish:
              'Enable http.cors(Customizer.withDefaults()) and define a CorsConfigurationSource bean with exact allowed origins (e.g., https://app.acme.io), never wildcard "*" when credentials are allowed.',
            underTheHood:
              'http.cors() activates Spring Security’s CorsFilter BEFORE authentication filters so OPTIONS preflight never gets blocked with 401.',
            contextSnapshot: [{ label: 'CorsFilter', value: 'Active before Auth filters', tone: 'authenticated' }],
          },
        ],
      },
    ],
    codeExamples: [
      {
        id: 'cors-security-6',
        label: 'CORS in Spring Security 6 + SPA CSRF Pattern',
        badge: 'Production Config',
        tone: 'good',
        code: `@Bean
public SecurityFilterChain spaChain(HttpSecurity http) throws Exception {
    return http
        // Activates CorsFilter BEFORE security auth filters!
        .cors(Customizer.withDefaults())
        // If using HttpOnly cookies/sessions with a React/Angular SPA:
        .csrf(csrf -> csrf
            .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
            .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler()) // handles BREACH + plain header
        )
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/public/**").permitAll()
            .anyRequest().authenticated()
        )
        .build();
}

@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration cfg = new CorsConfiguration();
    cfg.setAllowedOrigins(List.of("https://app.acme.io", "http://localhost:5173"));
    cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    cfg.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-XSRF-TOKEN"));
    cfg.setAllowCredentials(true); // Cannot use "*" in allowedOrigins when true!
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", cfg);
    return source;
}`,
        annotations: [
          {
            lines: '5',
            title: 'http.cors(Customizer.withDefaults())',
            explanation:
              'Automatically looks up your CorsConfigurationSource bean and places CorsFilter at the front of the SecurityFilterChain.',
          },
          {
            lines: '21-24',
            title: 'allowCredentials(true) + Explicit Origins',
            explanation:
              'Spring Boot throws IllegalArgumentException if you set allowCredentials(true) with allowedOrigins("*"). Use explicit origins (or allowedOriginPatterns).',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: 'Using @CrossOrigin Without http.cors() in Security Config',
        symptom: 'Browser fails with "CORS policy: Response to preflight request doesn’t pass access control check: 401".',
        rootCause:
          '@CrossOrigin is processed inside DispatcherServlet, which runs AFTER Spring Security blocks the unauthenticated OPTIONS preflight.',
        fix: 'Configure CorsConfigurationSource bean + http.cors(Customizer.withDefaults()).',
      },
      {
        title: 'POST /api/login Returns 403 Forbidden Even Though It Is permitAll()',
        symptom: 'Submitting a POST request works in Postman (no cookies/CSRF or GET) or fails with 403 in browser.',
        rootCause: 'CsrfFilter runs BEFORE AuthorizationFilter! permitAll() does NOT bypass CsrfFilter.',
        fix: 'For stateless Bearer-token APIs, disable CSRF. For cookie-based apps, include the X-XSRF-TOKEN header or ignore only specific non-browser webhooks.',
      },
    ],
    quiz: {
      id: 'q-cors-6',
      prompt:
        'A React SPA on https://app.example.com calls POST https://api.example.com/orders with an Authorization: Bearer header. The developer added @CrossOrigin on the controller, yet the browser reports a 401 on the preflight OPTIONS request. Why?',
      options: [
        '@CrossOrigin only supports GET requests.',
        'The browser does not attach Authorization headers to OPTIONS preflight requests, and Spring Security rejected OPTIONS before DispatcherServlet (@CrossOrigin) could run.',
        'CsrfFilter blocked the OPTIONS request with 401.',
        'Spring Boot 3 removed @CrossOrigin support.',
      ],
      correctIndex: 1,
      explanation:
        'Preflight OPTIONS requests never carry credentials/Authorization headers. Without http.cors() in Spring Security, Security rejects OPTIONS before MVC’s @CrossOrigin ever executes.',
    },
    interviewQuestions: [
      {
        id: 'iq-8',
        question: 'When is it safe to disable CSRF in Spring Security, and when is disabling it a security vulnerability?',
        difficulty: 'Mid',
        frequency: 'Very High',
        plainEnglishAnswer:
          'CSRF protects against browsers automatically attaching credentials (like session cookies or HttpOnly JWT cookies) on cross-site requests. If your API is strictly stateless and clients explicitly send tokens via an Authorization: Bearer header (which browsers never attach automatically), disabling CSRF is safe. If you store session IDs or JWTs in cookies, disabling CSRF leaves your app vulnerable!',
        seniorDepth:
          'Mention SameSite=Lax/Strict cookies as defense-in-depth, and explain the Spring Security 6 CookieCsrfTokenRepository + BREACH XOR handler consideration for SPAs.',
        followUpTrap:
          'Follow-up: "Does CORS protect against CSRF?" -> NO! CORS only stops evil.com from READING the response; a simple HTML form POST from evil.com can still execute state changes on your server unless CSRF/SameSite blocks it!',
      },
    ],
  },
  {
    id: 'oauth2-oidc-resource-server',
    number: 7,
    slug: 'oauth2-oidc-resource-server',
    title: 'OAuth 2.0, OIDC & Spring Resource Server',
    shortTitle: '7. OAuth2 & Resource Server',
    tagline:
      'Production-grade Auth Code + PKCE, JWKS public-key validation with oauth2ResourceServer(), and mapping custom Keycloak/Auth0 claims to Spring roles.',
    difficulty: 'Senior Deep Dive',
    estimatedMinutes: 16,
    interviewWeight: 'Staff Differentiator',
    plainEnglish: {
      analogyTitle: 'Government Passport Office (IdP) vs Airport Gate (Resource Server)',
      analogy:
        'In modern microservices, your Spring Boot API shouldn’t store passwords or manage password resets! Instead, an Identity Provider (Keycloak, Auth0, Cognito, Okta) acts like the Passport Office: users log in there (with MFA, Google Login, Passkeys) and receive a digitally signed JWT passport. Your Spring Boot microservices act as Resource Servers: they fetch the Passport Office’s public stamp (JWKS endpoint) once, cache it, and verify incoming tokens locally without ever calling the Passport Office on every request!',
      coreTakeaway:
        'Stop hand-rolling JwtAuthFilter when integrating with an OIDC provider. Spring’s spring-boot-starter-oauth2-resource-server validates signatures, JWKS key rotation, exp, and issuer automatically—you only customize JwtAuthenticationConverter to map provider claims into ROLE_* authorities.',
      keyTerms: [
        {
          term: 'OAuth 2.0 vs OIDC',
          simpleMeaning:
            'OAuth 2.0 is Authorization ("let App X read my calendar" -> Access Token). OIDC sits on top for Authentication ("who is this user?" -> ID Token + /userinfo).',
        },
        {
          term: 'Authorization Code + PKCE',
          simpleMeaning:
            'The gold-standard login flow for web/mobile apps. Uses a one-time code + cryptographic proof verifier so stolen redirect codes are useless.',
        },
        {
          term: 'JWKS (JSON Web Key Set)',
          simpleMeaning:
            'Public URL (/.well-known/jwks.json) where the IdP publishes its public RSA/EC keys so microservices can verify JWT signatures offline & handle key rotation.',
        },
        {
          term: 'JwtAuthenticationConverter',
          simpleMeaning:
            'Adapter that converts custom JWT claims (like Keycloak’s realm_access.roles or Cognito’s cognito:groups) into Spring GrantedAuthorities.',
        },
      ],
    },
    diagrams: [
      {
        id: 'arch-oauth2-jwks',
        title: 'Click Nodes: OIDC Login + Microservice Resource Server Architecture',
        subtitle: 'See how the Browser, IdP (Auth0/Keycloak), and Spring Boot Resource Server collaborate.',
        mode: 'architecture',
        viewBoxWidth: 960,
        viewBoxHeight: 350,
        legend: [
          { label: 'Client / BFF', layer: 'client' },
          { label: 'Identity Provider (IdP)', layer: 'auth' },
          { label: 'Spring Resource Server', layer: 'filter' },
          { label: 'Business API', layer: 'app' },
        ],
        nodes: [
          {
            id: 'oa-client',
            label: 'SPA / Mobile / BFF',
            sublabel: 'Auth Code + PKCE',
            x: 24,
            y: 130,
            width: 170,
            height: 76,
            layer: 'client',
            simpleSummary: 'Redirects user to IdP login page with code_challenge, exchanges code for tokens.',
            whyItExists: 'Keeps user passwords completely away from your app code.',
            interviewTrap:
              'In high-security enterprise apps, use a Backend-for-Frontend (BFF / Spring Cloud Gateway with oauth2Login) so JWTs stay on the server and browser only sees an HttpOnly session cookie!',
          },
          {
            id: 'oa-idp',
            label: 'Identity Provider (IdP)',
            sublabel: 'Keycloak / Okta / Auth0 / Cognito',
            x: 240,
            y: 30,
            width: 220,
            height: 76,
            layer: 'auth',
            badge: 'Private Key',
            simpleSummary: 'Authenticates user (MFA, SSO), signs Access JWT with private key, exposes /.well-known/jwks.json.',
            whyItExists: 'Centralizes SSO, MFA, and key rotation.',
          },
          {
            id: 'oa-bearer',
            label: 'BearerTokenAuthenticationFilter',
            sublabel: 'Built-in Spring Resource Server',
            x: 260,
            y: 215,
            width: 215,
            height: 76,
            layer: 'filter',
            springClass: 'BearerTokenAuthenticationFilter',
            simpleSummary: 'Extracts Bearer token and delegates verification to JwtAuthenticationProvider.',
            whyItExists: 'Replaces hand-written OncePerRequestFilter boilerplate.',
          },
          {
            id: 'oa-decoder',
            label: 'NimbusJwtDecoder',
            sublabel: 'Caches JWKS Public Keys',
            x: 525,
            y: 120,
            width: 195,
            height: 76,
            layer: 'auth',
            springClass: 'NimbusJwtDecoder',
            simpleSummary:
              'Verifies RSA/EC signature using cached JWKS keys, checks exp/nbf/iss. Refreshes JWKS automatically on unknown kid!',
            whyItExists: 'Zero network call per request while supporting seamless IdP key rotation.',
            interviewTrap:
              'Default Spring JWT decoder validates "exp", "nbf", and "iss" (if issuer-uri is set)—it does NOT automatically validate "aud" (audience) unless you add a JwtClaimValidator!',
          },
          {
            id: 'oa-conv',
            label: 'JwtAuthenticationConverter',
            sublabel: 'Maps claims -> ROLE_*',
            x: 525,
            y: 235,
            width: 195,
            height: 74,
            layer: 'filter',
            springClass: 'JwtAuthenticationConverter',
            simpleSummary:
              'By default, Spring ONLY maps "scope"/"scp" to SCOPE_xxx. Custom converter maps "roles" / "groups" to ROLE_xxx.',
            whyItExists: 'Makes @PreAuthorize("hasRole(\'ADMIN\')") work seamlessly with external IdPs.',
          },
          {
            id: 'oa-api',
            label: 'Protected Microservice',
            sublabel: '@AuthenticationPrincipal Jwt',
            x: 765,
            y: 130,
            width: 175,
            height: 76,
            layer: 'app',
            simpleSummary: 'Reads user claims cleanly via @AuthenticationPrincipal Jwt jwt.',
            whyItExists: 'Clean access to tenant_id, sub, email.',
          },
        ],
        edges: [
          { id: 'oe1', from: 'oa-client', to: 'oa-idp', label: '1. Login + PKCE' },
          { id: 'oe2', from: 'oa-client', to: 'oa-bearer', label: '2. Bearer JWT' },
          { id: 'oe3', from: 'oa-idp', to: 'oa-decoder', label: 'JWKS cached', style: 'dashed' },
          { id: 'oe4', from: 'oa-bearer', to: 'oa-decoder', label: 'verify' },
          { id: 'oe5', from: 'oa-decoder', to: 'oa-conv', label: 'Jwt' },
          { id: 'oe6', from: 'oa-conv', to: 'oa-api', label: 'JwtAuthenticationToken', style: 'success' },
        ],
      },
      {
        id: 'step-pkce-flow',
        title: 'Step-by-Step: Authorization Code + PKCE Flow',
        subtitle: 'Why Implicit Flow died and how PKCE protects public clients in 5 steps.',
        mode: 'stepper',
        viewBoxWidth: 960,
        viewBoxHeight: 230,
        nodes: [
          {
            id: 'p1',
            label: '1. Generate Verifier',
            sublabel: 'hash(secret) = challenge',
            x: 20,
            y: 75,
            width: 165,
            height: 74,
            layer: 'client',
            simpleSummary: 'Client generates random code_verifier and SHA-256 code_challenge.',
            whyItExists: 'Binds the start and end of login.',
          },
          {
            id: 'p2',
            label: '2. Redirect to IdP',
            sublabel: '+ code_challenge',
            x: 215,
            y: 75,
            width: 160,
            height: 74,
            layer: 'auth',
            simpleSummary: 'User logs in on IdP; IdP stores code_challenge.',
            whyItExists: 'Credentials never touch client JS.',
          },
          {
            id: 'p3',
            label: '3. Auth Code Return',
            sublabel: 'One-time ?code=xyz',
            x: 405,
            y: 75,
            width: 165,
            height: 74,
            layer: 'filter',
            simpleSummary: 'IdP redirects back with short-lived auth code.',
            whyItExists: 'Tokens never appear in browser URL bar!',
          },
          {
            id: 'p4',
            label: '4. Token Exchange',
            sublabel: 'POST code + code_verifier',
            x: 600,
            y: 75,
            width: 165,
            height: 74,
            layer: 'auth',
            simpleSummary: 'IdP hashes code_verifier and checks it matches step 1.',
            whyItExists: 'Stolen code alone is useless without verifier.',
          },
          {
            id: 'p5',
            label: '5. Call Spring API',
            sublabel: 'Authorization: Bearer',
            x: 795,
            y: 75,
            width: 145,
            height: 74,
            layer: 'success',
            simpleSummary: 'Resource Server verifies JWT via JWKS.',
            whyItExists: 'Fast stateless verification.',
          },
        ],
        edges: [
          { id: 'pe1', from: 'p1', to: 'p2', label: 'challenge' },
          { id: 'pe2', from: 'p2', to: 'p3', label: 'login ok' },
          { id: 'pe3', from: 'p3', to: 'p4', label: 'verifier' },
          { id: 'pe4', from: 'p4', to: 'p5', label: 'JWT', style: 'success' },
        ],
        steps: [
          {
            stepNumber: 1,
            title: 'Create Ephemeral PKCE Secret',
            activeNodeIds: ['p1'],
            activeEdgeIds: [],
            plainEnglish:
              'Before redirecting the user to login, the client creates a random secret (code_verifier) kept in memory, and computes its SHA-256 hash (code_challenge).',
            underTheHood: 'PKCE replaces the old client_secret for SPAs/mobile apps that cannot safely hide a static secret.',
            contextSnapshot: [{ label: 'PKCE', value: 'code_challenge = SHA256(verifier)', tone: 'neutral' }],
          },
          {
            stepNumber: 2,
            title: 'User Logs In Directly at the IdP',
            activeNodeIds: ['p2'],
            activeEdgeIds: ['pe1'],
            plainEnglish:
              'Browser goes to https://idp.acme.io/authorize?response_type=code&code_challenge=... The IdP handles password, MFA, or Google SSO.',
            underTheHood: 'Your application never handles raw user passwords!',
            contextSnapshot: [{ label: 'IdP Action', value: 'Saved code_challenge with session', tone: 'neutral' }],
          },
          {
            stepNumber: 3,
            title: 'IdP Redirects Back With a One-Time Code',
            activeNodeIds: ['p3'],
            activeEdgeIds: ['pe2'],
            plainEnglish:
              'Instead of putting a sensitive JWT in the URL hash (like the deprecated Implicit Flow did), the IdP sends a harmless one-time ?code=abc123.',
            underTheHood: 'Authorization codes expire in ~60 seconds and can only be used once.',
            contextSnapshot: [{ label: 'Redirect', value: '/callback?code=abc123', tone: 'neutral' }],
          },
          {
            stepNumber: 4,
            title: 'Exchange Code + Original Verifier for Tokens',
            activeNodeIds: ['p4'],
            activeEdgeIds: ['pe3'],
            plainEnglish:
              'Client sends a back-channel POST to /oauth/token with code=abc123 AND the original code_verifier. If an attacker intercepted the code, they don’t have the verifier—exchange fails!',
            underTheHood: 'IdP checks SHA256(code_verifier) == stored code_challenge, then issues ID Token + Access Token.',
            contextSnapshot: [{ label: 'Tokens Issued', value: 'Access JWT + Refresh Token', tone: 'authenticated' }],
          },
          {
            stepNumber: 5,
            title: 'Call Spring Boot Resource Server',
            activeNodeIds: ['p5'],
            activeEdgeIds: ['pe4'],
            plainEnglish:
              'Client calls your Spring Boot microservice with the Access JWT. Spring’s oauth2ResourceServer() verifies it using cached JWKS public keys in microseconds.',
            underTheHood: 'Spring caches JWKS keys by kid (Key ID) and only re-fetches if a rotated unknown kid arrives.',
            contextSnapshot: [{ label: 'Resource Server', value: '200 OK (Validated via JWKS)', tone: 'authenticated' }],
          },
        ],
      },
    ],
    codeExamples: [
      {
        id: 'resource-server-config',
        label: 'Spring Resource Server + Role & Audience Validators',
        badge: 'Senior Production',
        tone: 'good',
        code: `@Configuration
@EnableMethodSecurity
public class ResourceServerConfig {

    @Bean
    public SecurityFilterChain resourceChain(HttpSecurity http) throws Exception {
        return http
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtAuthenticationConverter(keycloakRoleConverter()))
            )
            .build();
    }

    @Bean
    public JwtAuthenticationConverter keycloakRoleConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            Map<String, Object> realmAccess = jwt.getClaim("realm_access");
            if (realmAccess == null) return List.of();
            @SuppressWarnings("unchecked")
            List<String> roles = (List<String>) realmAccess.getOrDefault("roles", List.of());
            return roles.stream()
                .map(role -> (GrantedAuthority) new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()))
                .toList();
        });
        return converter;
    }
}`,
        annotations: [
          {
            lines: '14-16',
            title: 'oauth2ResourceServer().jwt()',
            explanation:
              'Replaces custom JwtAuthFilter! Configure spring.security.oauth2.resourceserver.jwt.issuer-uri in application.yml and Spring handles JWKS discovery + caching.',
          },
          {
            lines: '21-32',
            title: 'Mapping Nested IdP Role Claims',
            explanation:
              'By default Spring maps "scope" -> SCOPE_*. Overriding JwtGrantedAuthoritiesConverter lets hasRole("ADMIN") read Keycloak/Auth0 custom role arrays.',
          },
        ],
      },
    ],
    pitfalls: [
      {
        title: 'Forgetting Audience ("aud") Validation in Multi-App OAuth2 Tenants',
        symptom: 'A token issued for App A is accepted by your App B microservice on the same Auth0/Keycloak tenant!',
        rootCause:
          'issuer-uri only validates who signed the token (iss) and expiry (exp). If two APIs share one IdP, App A’s token has a valid signature!',
        fix: 'Register a JwtDecoder bean with DelegatingOAuth2TokenValidator containing JwtValidators.createDefaultWithIssuer(issuer) AND a custom audience check (JwtClaimValidator).',
      },
      {
        title: 'Using Deprecated Implicit Flow Instead of Auth Code + PKCE',
        symptom: 'Access tokens leak in browser history, server logs, and Referer headers.',
        rootCause: 'Implicit flow returns #access_token=... directly in the redirect URL.',
        fix: 'Always use Authorization Code + PKCE (or BFF with Spring Cloud Gateway + oauth2Login).',
      },
    ],
    quiz: {
      id: 'q-oauth-7',
      prompt:
        'Your Spring Boot Resource Server uses spring.security.oauth2.resourceserver.jwt.issuer-uri. By default, an incoming JWT has claims {"scope": "orders:read", "roles": ["ADMIN"]}. Will @PreAuthorize("hasRole(\'ADMIN\')") succeed?',
      options: [
        'Yes, Spring automatically reads any claim named "roles".',
        'No! By default Spring only converts "scope"/"scp" claims into SCOPE_* authorities, ignoring custom "roles" claims until you configure a JwtAuthenticationConverter.',
        'Yes, because "orders:read" implies ADMIN.',
        'No, Resource Server requires an opaque token for roles.',
      ],
      correctIndex: 1,
      explanation:
        'Default JwtGrantedAuthoritiesConverter only extracts "scope" or "scp" and prefixes them with SCOPE_. To make hasRole("ADMIN") work with custom claims, provide a custom JwtAuthenticationConverter.',
    },
    interviewQuestions: [
      {
        id: 'iq-9',
        question: 'How does a Spring Boot Resource Server verify JWTs without calling the Identity Provider on every request, and what happens during key rotation?',
        difficulty: 'Senior',
        frequency: 'Very High',
        plainEnglishAnswer:
          'The Resource Server fetches the IdP’s public keys from the JWKS endpoint (/.well-known/jwks.json) and caches them in memory. Each incoming JWT header has a key ID ("kid") and cryptographic signature, which Spring verifies locally in microseconds. If the IdP rotates keys and signs a new token with a new "kid", NimbusJwtDecoder detects the cache miss on that "kid", re-fetches JWKS automatically, and verifies the token.',
        seniorDepth:
          'Mention adding an explicit audience ("aud") validator via DelegatingOAuth2TokenValidator, and explain why BFF (Backend-for-Frontend) with TokenRelay is preferred over exposing JWTs in browser localStorage for high-security SPAs.',
        followUpTrap:
          'Follow-up: "What if your Resource Server starts up while the IdP is temporarily unreachable?" -> Using jwk-set-uri instead of issuer-uri delays the HTTP call until the first request instead of failing startup during OIDC discovery!',
      },
    ],
  },
];
