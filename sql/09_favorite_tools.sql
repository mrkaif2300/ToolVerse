-- Create favorite_tools table
CREATE TABLE IF NOT EXISTS public.favorite_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tool_id UUID REFERENCES public.tools(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, tool_id)
);

-- Enable RLS
ALTER TABLE public.favorite_tools ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "Users can manage their own favorites"
  ON public.favorite_tools FOR ALL
  USING (auth.uid() = user_id);

-- Create index
CREATE INDEX idx_favorite_tools_user_id ON public.favorite_tools(user_id);
CREATE INDEX idx_favorite_tools_tool_id ON public.favorite_tools(tool_id);
