<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ========================================
        // ÉQUIPE DÉVELOPPEMENT
        // ========================================
        $leadDev = User::factory()->create([
            'name' => 'Thomas Durand',
            'email' => 'thomas.durand@entreprise.fr',
            'password' => Hash::make('password'),
        ]);

        $devs = collect([
            User::factory()->create([
                'name' => 'Marie Lambert',
                'email' => 'marie.lambert@entreprise.fr',
                'password' => Hash::make('password'),
            ]),
            User::factory()->create([
                'name' => 'Lucas Martin',
                'email' => 'lucas.martin@entreprise.fr',
                'password' => Hash::make('password'),
            ]),
            User::factory()->create([
                'name' => 'Chloé Petit',
                'email' => 'chloe.petit@entreprise.fr',
                'password' => Hash::make('password'),
            ]),
            User::factory()->create([
                'name' => 'Alexandre Rousseau',
                'email' => 'alexandre.rousseau@entreprise.fr',
                'password' => Hash::make('password'),
            ]),
        ]);

        // ========================================
        // ÉQUIPE RH
        // ========================================
        $rhManager = User::factory()->create([
            'name' => 'Sophie Bernard',
            'email' => 'sophie.bernard@entreprise.fr',
            'password' => Hash::make('password'),
        ]);

        $rhTeam = collect([
            User::factory()->create([
                'name' => 'Julie Moreau',
                'email' => 'julie.moreau@entreprise.fr',
                'password' => Hash::make('password'),
            ]),
            User::factory()->create([
                'name' => 'Pierre Leroy',
                'email' => 'pierre.leroy@entreprise.fr',
                'password' => Hash::make('password'),
            ]),
        ]);

        $allDevs = $devs->prepend($leadDev);
        $allRh = $rhTeam->prepend($rhManager);
        $allUsers = $allDevs->merge($allRh);

        // ========================================
        // PROJETS DÉVELOPPEMENT
        // ========================================

        // Projet 1: Refonte API
        $apiProject = Project::factory()->create([
            'owner_id' => $leadDev->id,
            'name' => 'Refonte API v2.0',
            'description' => 'Migration de l\'API REST vers une architecture microservices avec optimisation des performances.',
            'color' => '#3B82F6',
            'status' => 'active',
        ]);

        $apiTasks = [
            ['title' => 'Audit de l\'architecture actuelle', 'status' => 'completed', 'priority' => 'high', 'description' => 'Analyser l\'architecture monolithique existante et identifier les modules à découper.'],
            ['title' => 'Design des microservices', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Définir les bounded contexts et les interfaces entre services.'],
            ['title' => 'Migration service authentification', 'status' => 'in_progress', 'priority' => 'critical', 'description' => 'Extraire le module auth en service indépendant avec JWT.'],
            ['title' => 'Tests d\'intégration CI/CD', 'status' => 'in_progress', 'priority' => 'high', 'description' => 'Configurer les pipelines GitLab CI avec tests automatisés.'],
            ['title' => 'Documentation Swagger/OpenAPI', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Documenter tous les endpoints avec exemples de requêtes.'],
            ['title' => 'Migration service utilisateurs', 'status' => 'pending', 'priority' => 'high', 'description' => 'Service dédié à la gestion des utilisateurs et profils.'],
            ['title' => 'Monitoring et alerting', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Intégrer Prometheus et Grafana pour le monitoring.'],
            ['title' => 'Load testing', 'status' => 'pending', 'priority' => 'low', 'description' => 'Tests de charge avec k6 pour valider les performances.'],
        ];

        $this->createTasks($apiProject, $apiTasks, $leadDev, $allDevs);

        // Projet 2: Application Mobile
        $mobileProject = Project::factory()->create([
            'owner_id' => $devs[0]->id, // Marie
            'name' => 'App Mobile React Native',
            'description' => 'Développement de l\'application mobile cross-platform pour iOS et Android.',
            'color' => '#8B5CF6',
            'status' => 'active',
        ]);

        $mobileTasks = [
            ['title' => 'Setup projet React Native', 'status' => 'completed', 'priority' => 'high', 'description' => 'Initialiser le projet avec TypeScript et configuration ESLint.'],
            ['title' => 'Écrans d\'authentification', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Login, inscription, mot de passe oublié avec validation.'],
            ['title' => 'Navigation et routing', 'status' => 'completed', 'priority' => 'high', 'description' => 'Configuration React Navigation avec stack et tabs.'],
            ['title' => 'Intégration API REST', 'status' => 'in_progress', 'priority' => 'critical', 'description' => 'Connexion à l\'API backend avec gestion du token JWT.'],
            ['title' => 'Liste et détail des tâches', 'status' => 'in_progress', 'priority' => 'high', 'description' => 'Affichage des tâches avec filtres et recherche.'],
            ['title' => 'Notifications push', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Intégration Firebase Cloud Messaging.'],
            ['title' => 'Mode hors-ligne', 'status' => 'pending', 'priority' => 'low', 'description' => 'Synchronisation des données avec AsyncStorage.'],
            ['title' => 'Tests E2E Detox', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Tests end-to-end sur simulateurs iOS et Android.'],
            ['title' => 'Publication App Store', 'status' => 'pending', 'priority' => 'high', 'description' => 'Préparation des assets et soumission aux stores.'],
        ];

        $this->createTasks($mobileProject, $mobileTasks, $devs[0], $allDevs);

        // Projet 3: Dashboard Analytics
        $dashboardProject = Project::factory()->create([
            'owner_id' => $devs[1]->id, // Lucas
            'name' => 'Dashboard Analytics',
            'description' => 'Tableau de bord de visualisation des KPIs et métriques business.',
            'color' => '#10B981',
            'status' => 'active',
        ]);

        $dashboardTasks = [
            ['title' => 'Maquettes Figma', 'status' => 'completed', 'priority' => 'high', 'description' => 'Design des écrans principaux avec composants réutilisables.'],
            ['title' => 'Composants graphiques Chart.js', 'status' => 'completed', 'priority' => 'high', 'description' => 'Graphiques en barres, lignes, camemberts dynamiques.'],
            ['title' => 'Filtres temporels', 'status' => 'in_progress', 'priority' => 'medium', 'description' => 'Sélection de période avec presets (7j, 30j, 90j, custom).'],
            ['title' => 'Export PDF/Excel', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Génération de rapports téléchargeables.'],
            ['title' => 'Widgets personnalisables', 'status' => 'pending', 'priority' => 'low', 'description' => 'Drag & drop pour organiser le dashboard.'],
            ['title' => 'Temps réel WebSocket', 'status' => 'pending', 'priority' => 'high', 'description' => 'Mise à jour live des données via Socket.io.'],
        ];

        $this->createTasks($dashboardProject, $dashboardTasks, $devs[1], $allDevs);

        // Projet 4: Dette technique
        $techDebtProject = Project::factory()->create([
            'owner_id' => $leadDev->id,
            'name' => 'Réduction Dette Technique',
            'description' => 'Refactoring, mise à jour des dépendances et amélioration de la qualité du code.',
            'color' => '#F59E0B',
            'status' => 'active',
        ]);

        $techDebtTasks = [
            ['title' => 'Mise à jour Angular 18', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Migration vers Angular 18 avec signals et standalone components.'],
            ['title' => 'Audit sécurité npm', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Correction des vulnérabilités des dépendances.'],
            ['title' => 'Refactoring services legacy', 'status' => 'in_progress', 'priority' => 'high', 'description' => 'Réécriture des services avec injection moderne.'],
            ['title' => 'Couverture tests 80%', 'status' => 'in_progress', 'priority' => 'high', 'description' => 'Ajout de tests unitaires sur les modules critiques.'],
            ['title' => 'Migration Tailwind v4', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Mise à jour vers Tailwind CSS v4 avec nouveau système.'],
            ['title' => 'Optimisation bundle size', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Code splitting et lazy loading des modules.'],
            ['title' => 'Documentation technique', 'status' => 'review', 'priority' => 'low', 'description' => 'Wiki technique avec architecture et conventions.'],
        ];

        $this->createTasks($techDebtProject, $techDebtTasks, $leadDev, $allDevs);

        // ========================================
        // PROJETS RH
        // ========================================

        // Projet RH 1: Recrutement Q1 2026
        $recruitmentProject = Project::factory()->create([
            'owner_id' => $rhManager->id,
            'name' => 'Campagne Recrutement Q1 2026',
            'description' => 'Recrutement de 5 développeurs et 2 product managers pour renforcer les équipes.',
            'color' => '#EC4899',
            'status' => 'active',
        ]);

        $recruitmentTasks = [
            ['title' => 'Rédaction fiches de poste', 'status' => 'completed', 'priority' => 'high', 'description' => 'Définir les profils recherchés avec les managers techniques.'],
            ['title' => 'Publication offres LinkedIn', 'status' => 'completed', 'priority' => 'high', 'description' => 'Diffusion sur LinkedIn, Welcome to the Jungle, Indeed.'],
            ['title' => 'Tri des candidatures Dev Senior', 'status' => 'completed', 'priority' => 'critical', 'description' => '47 candidatures reçues, 12 présélectionnées.'],
            ['title' => 'Entretiens techniques round 1', 'status' => 'in_progress', 'priority' => 'critical', 'description' => 'Tests techniques avec l\'équipe dev (8 candidats).'],
            ['title' => 'Entretiens RH round 2', 'status' => 'in_progress', 'priority' => 'high', 'description' => 'Évaluation soft skills et culture fit.'],
            ['title' => 'Négociation salaires', 'status' => 'pending', 'priority' => 'high', 'description' => 'Préparation des propositions avec grille salariale.'],
            ['title' => 'Onboarding nouveaux arrivants', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Préparer le parcours d\'intégration et le matériel.'],
            ['title' => 'Suivi période d\'essai', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Points réguliers à 1 mois, 2 mois, 3 mois.'],
        ];

        $this->createTasks($recruitmentProject, $recruitmentTasks, $rhManager, $allRh);

        // Projet RH 2: Formation et développement
        $trainingProject = Project::factory()->create([
            'owner_id' => $rhTeam[0]->id, // Julie
            'name' => 'Plan Formation 2026',
            'description' => 'Organisation des formations techniques et soft skills pour l\'année.',
            'color' => '#06B6D4',
            'status' => 'active',
        ]);

        $trainingTasks = [
            ['title' => 'Recensement besoins formations', 'status' => 'completed', 'priority' => 'high', 'description' => 'Entretiens avec managers pour identifier les besoins.'],
            ['title' => 'Sélection organismes certifiés', 'status' => 'completed', 'priority' => 'medium', 'description' => 'Comparatif des prestataires Qualiopi.'],
            ['title' => 'Formation Angular avancé', 'status' => 'in_progress', 'priority' => 'high', 'description' => 'Session de 3 jours pour 6 développeurs.'],
            ['title' => 'Workshop Leadership', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Formation management pour les nouveaux leads.'],
            ['title' => 'Certification AWS', 'status' => 'pending', 'priority' => 'high', 'description' => 'Préparation certification Solutions Architect.'],
            ['title' => 'Formation RGPD', 'status' => 'pending', 'priority' => 'critical', 'description' => 'Mise à jour obligatoire pour tous les collaborateurs.'],
            ['title' => 'Bilan CPF équipes', 'status' => 'pending', 'priority' => 'low', 'description' => 'Accompagnement utilisation du Compte Personnel Formation.'],
        ];

        $this->createTasks($trainingProject, $trainingTasks, $rhTeam[0], $allRh);

        // Projet RH 3: Bien-être au travail
        $wellbeingProject = Project::factory()->create([
            'owner_id' => $rhTeam[1]->id, // Pierre
            'name' => 'QVT & Bien-être 2026',
            'description' => 'Initiatives Qualité de Vie au Travail et engagement collaborateurs.',
            'color' => '#84CC16',
            'status' => 'active',
        ]);

        $wellbeingTasks = [
            ['title' => 'Enquête satisfaction annuelle', 'status' => 'completed', 'priority' => 'high', 'description' => 'Questionnaire anonyme envoyé à tous les collaborateurs.'],
            ['title' => 'Analyse résultats enquête', 'status' => 'completed', 'priority' => 'high', 'description' => 'Score eNPS: 42, points d\'amélioration identifiés.'],
            ['title' => 'Mise en place télétravail flexible', 'status' => 'in_progress', 'priority' => 'critical', 'description' => 'Nouvelle charte 3 jours télétravail/semaine.'],
            ['title' => 'Aménagement espace détente', 'status' => 'in_progress', 'priority' => 'medium', 'description' => 'Création d\'une salle de repos avec mobilier ergonomique.'],
            ['title' => 'Programme sport entreprise', 'status' => 'pending', 'priority' => 'low', 'description' => 'Partenariat salle de sport + cours yoga.'],
            ['title' => 'Team buildings trimestriels', 'status' => 'pending', 'priority' => 'medium', 'description' => 'Organisation d\'activités cohésion d\'équipe.'],
            ['title' => 'Bilan carbone déplacements', 'status' => 'pending', 'priority' => 'low', 'description' => 'Étude forfait mobilité durable.'],
        ];

        $this->createTasks($wellbeingProject, $wellbeingTasks, $rhTeam[1], $allRh);

        // Projet archivé pour l'historique
        $archivedProject = Project::factory()->create([
            'owner_id' => $leadDev->id,
            'name' => 'Migration Cloud AWS',
            'description' => 'Migration de l\'infrastructure on-premise vers AWS.',
            'color' => '#6B7280',
            'status' => 'completed',
        ]);

        $archivedTasks = [
            ['title' => 'Audit infrastructure actuelle', 'status' => 'completed', 'priority' => 'high', 'description' => 'Inventaire des serveurs et dépendances.'],
            ['title' => 'Architecture cible AWS', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Design avec ECS, RDS, ElastiCache.'],
            ['title' => 'Migration base de données', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Migration MySQL vers RDS avec DMS.'],
            ['title' => 'Déploiement conteneurs ECS', 'status' => 'completed', 'priority' => 'high', 'description' => 'Configuration Fargate avec auto-scaling.'],
            ['title' => 'Cutover production', 'status' => 'completed', 'priority' => 'critical', 'description' => 'Basculement DNS et validation.'],
        ];

        $this->createTasks($archivedProject, $archivedTasks, $leadDev, $allDevs);
    }

    private function createTasks(Project $project, array $tasks, User $creator, $assignableUsers): void
    {
        foreach ($tasks as $index => $taskData) {
            $dueDate = match ($taskData['status']) {
                'completed' => now()->subDays(rand(5, 30)),
                'in_progress' => now()->addDays(rand(3, 14)),
                'review' => now()->addDays(rand(1, 7)),
                default => now()->addDays(rand(7, 45)),
            };

            $task = Task::create([
                'project_id' => $project->id,
                'created_by' => $creator->id,
                'title' => $taskData['title'],
                'description' => $taskData['description'],
                'status' => $taskData['status'],
                'priority' => $taskData['priority'],
                'due_date' => $dueDate,
                'position' => $index,
            ]);

            // Assigner 1-3 personnes aléatoires
            $randomUsers = $assignableUsers->random(rand(1, min(3, $assignableUsers->count())))->pluck('id');
            $task->assignees()->attach(
                $randomUsers->mapWithKeys(fn($id) => [$id => ['assigned_at' => now()->subDays(rand(1, 30))]])->toArray()
            );
        }
    }
}
