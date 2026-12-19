<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quote_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code', 32)->unique();
            $table->foreignId('product_model_id')->constrained('product_models')->restrictOnDelete();
            $table->foreignId('product_finish_id')->constrained('product_finishes')->restrictOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->enum('buyer_type', ['homeowner', 'interior_designer', 'bulk_dealer'])->default('homeowner');
            $table->enum('wall_type', ['concrete_brick', 'drywall_partition', 'unsure'])->default('concrete_brick');
            $table->unsignedInteger('estimated_total_inr');
            $table->string('customer_name', 120);
            $table->string('phone', 20);
            $table->string('email', 160)->nullable();
            $table->string('city', 80);
            $table->string('pincode', 10);
            $table->text('notes')->nullable();
            $table->enum('status', ['new', 'contacted', 'quoted', 'converted', 'archived'])->default('new');
            $table->string('utm_source', 120)->nullable();
            $table->string('ip_hash', 64)->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('buyer_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_requests');
    }
};
